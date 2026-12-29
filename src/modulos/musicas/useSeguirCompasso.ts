import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

// #region Quanto rolar a página para o compasso caber na faixa livre da tela (puro)

export interface Faixa {
    topo: number
    base: number
}

/** 0 quando já aparece; senão o menor deslocamento (o topo tem prioridade se não couber). */
export function deslocamentoParaVer(alvo: Faixa, livre: Faixa): number {
    if (alvo.topo < livre.topo) return alvo.topo - livre.topo
    if (alvo.base > livre.base) return Math.min(alvo.base - livre.base, alvo.topo - livre.topo)
    return 0
}

/** Onde a caixa da cifra para ao mostrar o compasso a um terço da altura. */
export const rolagemDaCaixa = (topoNaCaixa: number, alturaVisivel: number, alturaTotal: number): number =>
    Math.min(Math.max(0, topoNaCaixa - alturaVisivel / 3), Math.max(0, alturaTotal - alturaVisivel))

// #endregion

// #region Página acompanha a música; quem rola à mão fica no controle até tocar de novo

/** Altura do menu do topo e folga em volta do compasso. */
const MENU_TOPO_PX = 56
const FOLGA_PX = 12
/** Tempo em que uma rolagem ainda é nossa (animação); depois disso é do aluno. */
const ROLAGEM_PROPRIA_MS = 900

export function useSeguirCompasso(
    raiz: Readonly<Ref<HTMLElement | null>>,
    indice: () => number,
    tocando: Ref<boolean>,
) {
    /** A caixa da cifra e a página rolam sozinhas. */
    const seguindo = ref(true)
    let nossaAte = 0

    /** Entre o que fica preso no topo e o que é fixo no rodapé (controles e menu do celular). */
    function faixaLivre(el: HTMLElement): Faixa {
        const partes = (seletor: string) => [...document.querySelectorAll<HTMLElement>(seletor)]
        const com = (posicao: string) => (e: HTMLElement) => getComputedStyle(e).position === posicao
        const presos = partes('.player-musica__palco').filter((e) => el.contains(e))
        const altura = Math.max(0, ...presos.filter(com('sticky')).map((e) => e.offsetHeight))
        const fixos = partes('.controles, .menu-topo__nav').filter(com('fixed'))
        return {
            topo: MENU_TOPO_PX + altura + FOLGA_PX,
            base: Math.min(window.innerHeight, ...fixos.map((e) => e.getBoundingClientRect().top)) - FOLGA_PX,
        }
    }

    async function mostrar() {
        nossaAte = performance.now() + ROLAGEM_PROPRIA_MS
        await nextTick()
        const caixa = raiz.value?.querySelector<HTMLElement>('.cifra')
        const compasso = caixa?.querySelector<HTMLElement>(`[data-indice="${indice()}"]`)
        if (!raiz.value || !caixa || !compasso || !tocando.value) return
        const limites = caixa.getBoundingClientRect()
        const livre = faixaLivre(raiz.value)
        if (!seguindo.value) {
            // O aluno voltou para perto da música: retoma o acompanhamento
            const { top, bottom } = compasso.getBoundingClientRect()
            const naCaixa = top >= limites.top && bottom <= limites.bottom
            if (naCaixa && deslocamentoParaVer({ topo: top, base: bottom }, livre) === 0) seguindo.value = true
            return
        }
        // A caixa também está rolando: usa a posição em que ela vai parar
        const rolagem = rolagemDaCaixa(compasso.offsetTop, caixa.clientHeight, caixa.scrollHeight)
        const topo = limites.top + compasso.offsetTop - rolagem
        // Mostra também a linha seguinte, para ler adiantado
        const base = Math.min(topo + compasso.offsetHeight * 2.2, limites.bottom)
        const delta = deslocamentoParaVer({ topo, base }, livre)
        if (delta !== 0) window.scrollBy({ top: delta, behavior: comportamentoDaRolagem() })
    }

    watch(tocando, (t) => {
        seguindo.value = true
        if (t) void mostrar()
    })
    watch(indice, () => void mostrar())

    const soltar = () => (seguindo.value = false)
    // Barra de rolagem e teclado só aparecem como "scroll": fora da nossa animação, foi o aluno
    const aoRolar = () => performance.now() > nossaAte && soltar()
    // Painel "Mais" abriu ou fechou: a faixa livre mudou
    const aoMudarControles = () => tocando.value && void mostrar()
    const observador = new ResizeObserver(aoMudarControles)
    onMounted(() => {
        const controles = raiz.value?.querySelector('.controles')
        if (controles) observador.observe(controles)
        controles?.addEventListener('click', aoMudarControles)
        window.addEventListener('resize', aoMudarControles)
        window.addEventListener('wheel', soltar, { passive: true })
        window.addEventListener('touchmove', soltar, { passive: true })
        window.addEventListener('scroll', aoRolar, { passive: true, capture: true })
    })
    onBeforeUnmount(() => {
        observador.disconnect()
        window.removeEventListener('resize', aoMudarControles)
        window.removeEventListener('wheel', soltar)
        window.removeEventListener('touchmove', soltar)
        window.removeEventListener('scroll', aoRolar, { capture: true })
    })
    return { seguindo }
}

/** Suave, salvo movimento reduzido ou aba oculta (a animação ficaria parada no meio). */
export const comportamentoDaRolagem = (): ScrollBehavior =>
    document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

// #endregion
