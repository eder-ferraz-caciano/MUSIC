import { noteName, type NoteName, type PitchClass } from './notas'
import { midiAt, pitchClassAt, type StringNumber } from './afinacao'

// #region Modelo único de posição e nota no braço

/** Uma posição no braço (casa 0 = corda solta). */
export interface FretPosition {
    string: StringNumber
    fret: number
}

/** Tom de acorde/escala encontrado no braço, com o intervalo em semitons a partir da raiz. */
export interface FretTone extends FretPosition {
    pitchClass: PitchClass
    name: NoteName
    interval: number
}

/** Intervalos em semitons a partir da raiz (ex.: maior = [0, 4, 7]). */
export type Intervals = readonly number[]

// #endregion

// #region Geração de tons dentro de uma faixa de casas

/** Ordem de varredura: da corda grave (6) para a aguda (1). */
const LOW_TO_HIGH: readonly StringNumber[] = [6, 5, 4, 3, 2, 1]

/** Todos os tons de `intervals` sobre `root` entre as casas `range` (inclusivas). */
export function tonesInRange(root: PitchClass, intervals: Intervals, range: readonly [number, number]): FretTone[] {
    const pcs = intervals.map((i) => (root + i) % 12)
    const out: FretTone[] = []
    for (const s of LOW_TO_HIGH) {
        for (let fret = range[0]; fret <= range[1]; fret++) {
            const pc = pitchClassAt(s, fret)
            const idx = pcs.indexOf(pc)
            if (idx !== -1) out.push({ string: s, fret, pitchClass: pc, name: noteName(pc), interval: intervals[idx]! })
        }
    }
    return out
}

// #endregion

// #region Desenho de 3 notas por corda

/**
 * Desenho "3 notas por corda" de uma escala, começando na casa `casaInicial` da 6ª corda
 * (que deve ser nota da escala). Sobe a escala em ordem e põe 3 notas seguidas em cada corda.
 */
export function tonesThreePerString(root: PitchClass, intervals: Intervals, casaInicial: number): FretTone[] {
    const pcs = intervals.map((i) => (root + i) % 12)
    const out: FretTone[] = []
    let midi = midiAt(6, casaInicial)!
    for (const s of LOW_TO_HIGH) {
        const solta = midiAt(s, 0)!
        for (let n = 0; n < 3; n++) {
            while (!pcs.includes(midi % 12)) midi++
            const pc = midi % 12
            const fret = midi - solta
            out.push({ string: s, fret, pitchClass: pc, name: noteName(pc), interval: intervals[pcs.indexOf(pc)]! })
            midi++
        }
    }
    return out
}

// #endregion
