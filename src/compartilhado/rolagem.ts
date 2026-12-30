// #region Faixa livre da tela: entre o menu do topo e o que é fixo no rodapé

export interface Faixa {
    topo: number
    base: number
}

export const MENU_TOPO_PX = 56
/** Respiro em volta do que se quer mostrar. */
export const FOLGA_PX = 12

/** 0 quando já aparece; senão o menor deslocamento (o topo tem prioridade se não couber). */
export function deslocamentoParaVer(alvo: Faixa, livre: Faixa): number {
    if (alvo.topo < livre.topo) return alvo.topo - livre.topo
    if (alvo.base > livre.base) return Math.min(alvo.base - livre.base, alvo.topo - livre.topo)
    return 0
}

/** Onde começa o rodapé fixo (menu do celular e o que mais for passado); sem ele, o fim da janela. */
export function baseLivre(seletor = '.menu-topo__nav'): number {
    const fixos = [...document.querySelectorAll<HTMLElement>(seletor)].filter(
        (e) => getComputedStyle(e).position === 'fixed',
    )
    return Math.min(window.innerHeight, ...fixos.map((e) => e.getBoundingClientRect().top)) - FOLGA_PX
}

/** Suave, salvo movimento reduzido ou aba oculta (a animação ficaria parada no meio). */
export const comportamentoDaRolagem = (): ScrollBehavior =>
    document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/** Altura do menu do topo como está na tela (cresce com a letra do aluno). */
const alturaDoMenu = (): number => document.querySelector<HTMLElement>('.menu-topo')?.offsetHeight ?? MENU_TOPO_PX

/** Rola a página o mínimo para mostrar de `inicio` até `fim` sem nada atrás dos menus (nem de `rodape`). */
export function trazerParaVista(inicio: Element, fim: Element = inicio, rodape?: string) {
    const alvo = { topo: inicio.getBoundingClientRect().top, base: fim.getBoundingClientRect().bottom }
    const delta = deslocamentoParaVer(alvo, { topo: alturaDoMenu() + FOLGA_PX, base: baseLivre(rodape) })
    if (delta !== 0) window.scrollBy({ top: delta, behavior: comportamentoDaRolagem() })
}

// #endregion
