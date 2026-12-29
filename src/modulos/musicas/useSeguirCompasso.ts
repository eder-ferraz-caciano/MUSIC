import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue'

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
const TECLAS_DE_ROLAGEM = ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']

export function useSeguirCompasso(
    raiz: Readonly<Ref<HTMLElement | null>>,
    indice: () => number,
    tocando: Ref<boolean>,
) {
    let seguindo = true

    /** Entre o que fica preso no topo e a barra de controles do rodapé (celular). */
    function faixaLivre(el: HTMLElement): Faixa {
        const palco = el.querySelector<HTMLElement>('.player-musica__palco')
        const controles = el.querySelector<HTMLElement>('.controles')
        const preso = palco && getComputedStyle(palco).position === 'sticky' ? palco.offsetHeight : 0
        const fixo = controles && getComputedStyle(controles).position === 'fixed'
        return {
            topo: MENU_TOPO_PX + preso + FOLGA_PX,
            base: (fixo ? controles.getBoundingClientRect().top : window.innerHeight) - FOLGA_PX,
        }
    }

    async function mostrar() {
        await nextTick()
        const caixa = raiz.value?.querySelector<HTMLElement>('.cifra')
        const compasso = caixa?.querySelector<HTMLElement>(`[data-indice="${indice()}"]`)
        if (!raiz.value || !caixa || !compasso || !tocando.value) return
        // A caixa também está rolando: usa a posição em que ela vai parar
        const rolagem = rolagemDaCaixa(compasso.offsetTop, caixa.clientHeight, caixa.scrollHeight)
        const limites = caixa.getBoundingClientRect()
        const topo = limites.top + compasso.offsetTop - rolagem
        // Mostra também a linha seguinte, para ler adiantado
        const base = Math.min(topo + compasso.offsetHeight * 2.2, limites.bottom)
        const delta = deslocamentoParaVer({ topo, base }, faixaLivre(raiz.value))
        if (delta === 0) seguindo = true
        if (delta === 0 || !seguindo) return
        const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollBy({ top: delta, behavior: reduzir ? 'auto' : 'smooth' })
    }

    watch(tocando, (t) => {
        seguindo = true
        if (t) void mostrar()
    })
    watch(indice, () => void mostrar())

    const soltar = () => (seguindo = false)
    const aoTeclar = (e: KeyboardEvent) => TECLAS_DE_ROLAGEM.includes(e.key) && soltar()
    onMounted(() => {
        window.addEventListener('wheel', soltar, { passive: true })
        window.addEventListener('touchmove', soltar, { passive: true })
        window.addEventListener('keydown', aoTeclar)
    })
    onBeforeUnmount(() => {
        window.removeEventListener('wheel', soltar)
        window.removeEventListener('touchmove', soltar)
        window.removeEventListener('keydown', aoTeclar)
    })
}

// #endregion
