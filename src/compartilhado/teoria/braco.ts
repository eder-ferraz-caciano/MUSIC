import { noteName, type NoteName, type PitchClass } from './notas'
import { pitchClassAt, type StringNumber } from './afinacao'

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
