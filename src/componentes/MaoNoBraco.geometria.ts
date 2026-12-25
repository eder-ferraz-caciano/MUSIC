import type { DictChord } from '../modulos/dicionario/dados/acordes'

// #region Geometria da mão no braço (vista de quem toca, olhando para baixo)
// Pestana à esquerda; 6ª corda em cima, 1ª embaixo; os dedos chegam por baixo do braço.

export const LARGURA = 260
export const ALTURA = 180
export const CASAS_VISIVEIS = 4
const X_PESTANA = 24
const LARGURA_CASA = 56
const Y_CORDA_6 = 30
const ESPACO_CORDAS = 13
const Y_PALMA = 162

export interface DedoNaMao {
    dedo: number
    /** Ponta do dedo (onde aperta). */
    ponta: { x: number; y: number }
    /** Nó do dedo, na palma. */
    base: { x: number; y: number }
    /** Ponto de controle da curva (dedo arqueado). */
    curva: { x: number; y: number }
}

export interface MaoDesenho {
    casaInicial: number
    cordasY: number[]
    trastesX: number[]
    dedos: DedoNaMao[]
    palma: { x: number; y: number }
    polegar: { x: number; y: number }
}

/** Y da corda s (1–6). */
export const cordaY = (s: number): number => Y_CORDA_6 + (6 - s) * ESPACO_CORDAS

/** X do meio da casa f, contando a partir da casa inicial do desenho. */
export const casaX = (f: number, inicial: number): number => X_PESTANA + (f - inicial + 0.5) * LARGURA_CASA

/** Monta a mão a partir das posições com dedo (1–4); cordas soltas não têm dedo. */
export function desenharMao(chord: Pick<DictChord, 'positions' | 'baseFret'>): MaoDesenho {
    const inicial = Math.max(1, chord.baseFret)
    // Um dedo por número (na pestana, o mesmo dedo aparece em várias cordas: fica a mais aguda)
    const porDedo = new Map<number, { string: number; fret: number }>()
    for (const p of chord.positions)
        if (p.finger && p.fret > 0) {
            const atual = porDedo.get(p.finger)
            if (!atual || p.string < atual.string) porDedo.set(p.finger, { string: p.string, fret: p.fret })
        }
    const pontas = [...porDedo.entries()].map(([dedo, p]) => ({ dedo, x: casaX(p.fret, inicial), y: cordaY(p.string) }))
    const media = pontas.length ? pontas.reduce((t, p) => t + p.x, 0) / pontas.length : casaX(inicial + 1, inicial)
    const palma = { x: media - 6, y: Y_PALMA }
    const dedos: DedoNaMao[] = pontas
        .sort((a, b) => a.dedo - b.dedo)
        .map(({ dedo, x, y }) => {
            const base = { x: palma.x + (dedo - 2.5) * 20, y: palma.y - 26 }
            return { dedo, ponta: { x, y }, base, curva: { x: (x + base.x) / 2 + 6, y: Math.max(y, base.y) + 6 } }
        })
    return {
        casaInicial: inicial,
        cordasY: [6, 5, 4, 3, 2, 1].map(cordaY),
        trastesX: Array.from({ length: CASAS_VISIVEIS + 1 }, (_, i) => X_PESTANA + i * LARGURA_CASA),
        dedos,
        palma,
        polegar: { x: palma.x - 20, y: Y_CORDA_6 - 13 },
    }
}

// #endregion
