import { onBeforeUnmount, onMounted } from 'vue'

// #region Foco do teclado: não se perde quando o botão usado some, nem fica atrás das barras fixas

/** Ancestral mais próximo que ainda está na página, dentro do conteúdo da tela. */
const sobrevivente = (caminho: readonly HTMLElement[]) =>
    caminho.find((e) => e.isConnected && !!e.closest('main') && e.tagName !== 'MAIN')

/** Algum ponto do elemento (alto, meio ou base) está sob uma barra fixa? */
function coberto(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect()
    return [r.top + 2, r.top + r.height / 2, r.bottom - 2].some((y) => {
        const cima = document.elementFromPoint(r.left + r.width / 2, y)
        if (!cima || el.contains(cima) || cima.contains(el)) return false
        const barra = cima.closest('.menu-topo, .controles, .player-musica__palco')
        return !!barra && !barra.contains(el)
    })
}

/** Numa faixa que rola de lado, parte do elemento está fora dela? */
function cortadoDeLado(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect()
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (p.scrollWidth <= p.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(p).overflowX)) continue
        const faixa = p.getBoundingClientRect()
        return r.left < Math.max(0, faixa.left) || r.right > Math.min(window.innerWidth, faixa.right)
    }
    return false
}

/** Usar uma vez, na casca do app. */
export function usarFocoFirme() {
    let caminho: HTMLElement[] = []
    const aoFocar = (e: FocusEvent) => {
        const el = e.target as HTMLElement
        caminho = []
        for (let p = el.parentElement; p; p = p.parentElement) caminho.push(p)
        caminho.unshift(el)
        if (!el.closest('main') || !el.matches(':focus-visible')) return
        if (cortadoDeLado(el)) el.scrollIntoView({ block: 'nearest', inline: 'center' })
        if (coberto(el)) el.scrollIntoView({ block: 'center', inline: 'nearest' })
    }
    // Saiu por vontade do aluno (o elemento continua na página): nada a devolver
    const aoSair = (e: FocusEvent) => {
        const el = e.target as HTMLElement
        queueMicrotask(() => el.isConnected && caminho[0] === el && document.activeElement !== el && (caminho = []))
    }
    const observador = new MutationObserver(() => {
        if (!caminho.length || caminho[0]!.isConnected) return
        const alvo = document.activeElement === document.body ? sobrevivente(caminho) : undefined
        caminho = []
        if (!alvo) return
        alvo.dataset.focoFirme = ''
        if (!alvo.hasAttribute('tabindex')) alvo.tabIndex = -1
        alvo.focus({ preventScroll: true })
    })
    onMounted(() => {
        document.addEventListener('focusin', aoFocar)
        document.addEventListener('focusout', aoSair)
        observador.observe(document.body, { childList: true, subtree: true })
    })
    onBeforeUnmount(() => {
        document.removeEventListener('focusin', aoFocar)
        document.removeEventListener('focusout', aoSair)
        observador.disconnect()
    })
}

// #endregion
