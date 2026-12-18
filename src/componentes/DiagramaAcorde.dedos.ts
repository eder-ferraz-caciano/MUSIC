import type { DictChord, Position } from '../modulos/dicionario/dados/acordes'

// #region Ordem de dedilhado (animação "dedos entrando no acorde")

/** Um passo da animação: um dedo pousando (com ou sem pestana). */
export interface PassoDedo {
    /** Dedo do passo (1–4); ausente para posições sem dedo sugerido. */
    dedo?: number
    /** Este passo desenha a pestana. */
    pestana: boolean
    /** Posições pressionadas (casa > 0) que entram neste passo. */
    posicoes: Position[]
}

/** Está dentro da pestana (mesma casa e entre as cordas cobertas)? */
const naPestana = (chord: DictChord, p: Position): boolean => {
    const b = chord.barre
    if (!b) return false
    const [min, max] = [Math.min(b.fromString, b.toString), Math.max(b.fromString, b.toString)]
    return p.fret === b.fret && p.string >= min && p.string <= max
}

/**
 * Ordem em que os dedos entram: dedo 1, 2, 3, 4 (a pestana vai junto do dedo que a faz,
 * em geral o 1); por último as posições sem dedo, da corda grave (6) à aguda (1).
 */
export const ordemDosDedos = (chord: DictChord): PassoDedo[] => {
    const pressionadas = chord.positions.filter((p) => p.fret > 0)
    const dedoDaPestana = chord.barre ? (pressionadas.find((p) => naPestana(chord, p) && p.finger)?.finger ?? 1) : 0
    const passos: PassoDedo[] = []
    for (let dedo = 1; dedo <= 4; dedo++) {
        const pestana = dedo === dedoDaPestana
        const posicoes = pressionadas.filter((p) => p.finger === dedo || (pestana && !p.finger && naPestana(chord, p)))
        if (posicoes.length || pestana) passos.push({ dedo, pestana, posicoes })
    }
    // Sem dedo sugerido (e fora da pestana): uma a uma, grave → aguda
    pressionadas
        .filter((p) => !p.finger && !(dedoDaPestana && naPestana(chord, p)))
        .sort((a, b) => b.string - a.string)
        .forEach((p) => passos.push({ pestana: false, posicoes: [p] }))
    return passos
}

/** Índice do passo de cada posição (para saber quando cada bolinha aparece). */
export const passoDaPosicao = (passos: PassoDedo[], p: Position): number =>
    passos.findIndex((passo) => passo.posicoes.includes(p))

// #endregion
