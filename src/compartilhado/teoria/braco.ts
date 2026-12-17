import { noteName, type NoteName, type PitchClass } from './notas'
import { pitchClassAt, type StringNumber } from './afinacao'

// #region Modelo único de posição e nota no braço

/** Uma posição no braço (casa 0 = corda solta). */
export interface FretPosition {
    string: StringNumber
    fret: number
}

/** Posição com rótulo e classe de cor — o que Fretboard.vue desenha. */
export interface FretNote extends FretPosition {
    label: string
    color: string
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

/** Regra de coloração: sobrescritas por intervalo, raiz, terça e demais. */
export interface ToneColors {
    root: string
    other: string
    third?: string
    specials?: readonly { interval: number; color: string }[]
}

/** Converte tons em notas desenháveis, aplicando a regra de cor. */
export const colorTones = (tones: FretTone[], c: ToneColors): FretNote[] =>
    tones.map((t) => {
        const special = c.specials?.find((s) => s.interval === t.interval)
        const isThird = t.interval === 3 || t.interval === 4
        const color = special ? special.color : t.interval === 0 ? c.root : isThird && c.third ? c.third : c.other
        return { string: t.string, fret: t.fret, label: t.name, color }
    })

// #endregion
