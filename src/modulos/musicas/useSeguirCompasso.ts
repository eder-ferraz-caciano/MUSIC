import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import {
    baseLivre,
    comportamentoDaRolagem,
    deslocamentoParaVer,
    FOLGA_PX,
    MENU_TOPO_PX,
    type Faixa,
} from '../../compartilhado/rolagem'

// #region Rolagem da caixa da cifra (puro)

/** Onde a caixa da cifra para ao mostrar o compasso a um terço da altura. */
export const rolagemDaCaixa = (topoNaCaixa: number, alturaVisivel: number, alturaTotal: number): number =>
    Math.min(Math.max(0, topoNaCaixa - alturaVisivel / 3), Math.max(0, alturaTotal - alturaVisivel))

// #endregion

// #region Página acompanha a música; quem rola à mão fica no controle até tocar de novo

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
        // Com o celular deitado o palco fica ao lado da cifra: não tira altura dela
        const cifra = el.querySelector('.cifra')?.getBoundingClientRect()
        const presos = partes('.player-musica__palco').filter(
            (e) => el.contains(e) && (!cifra || e.getBoundingClientRect().right > cifra.left),
        )
        const altura = Math.max(0, ...presos.filter(com('sticky')).map((e) => e.offsetHeight))
        return {
            topo: MENU_TOPO_PX + altura + FOLGA_PX,
            base: baseLivre('.controles, .menu-topo__nav'),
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

// #endregion
