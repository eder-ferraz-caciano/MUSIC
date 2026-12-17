import { midiToNote, mod12, noteName, type NoteName, type PitchClass } from './notes'

// #region Afinação padrão: corda 1 = Mi agudo (E4) … corda 6 = Mi grave (E2)

/** Número da corda, de 1 (aguda) a 6 (grave). */
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6

export const STRING_NUMBERS: readonly StringNumber[] = [1, 2, 3, 4, 5, 6]

/** MIDI de cada corda solta, indexado pelo número da corda. */
const OPEN_MIDI: Record<StringNumber, number> = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 }

export const isStringNumber = (s: number): s is StringNumber => s >= 1 && s <= 6 && Number.isInteger(s)

// #endregion

// #region Consultas de posição no braço

/** Número MIDI da nota na corda/casa; undefined para corda inválida. */
export const midiAt = (s: number, fret: number): number | undefined =>
    isStringNumber(s) ? OPEN_MIDI[s] + fret : undefined

/** Classe de altura na corda/casa. */
export const pitchClassAt = (s: StringNumber, fret: number): PitchClass => mod12(OPEN_MIDI[s] + fret)

/** Nome da nota (sem oitava) na corda/casa; '' para corda inválida. */
export const noteNameAt = (s: number, fret: number): NoteName | '' =>
    isStringNumber(s) ? noteName(OPEN_MIDI[s] + fret) : ''

/** Nota científica (ex.: "C#4") na corda/casa, pronta para o Tone.js; '' para corda inválida. */
export const scientificNoteAt = (s: number, fret: number): string => {
    const midi = midiAt(s, fret)
    return midi === undefined ? '' : midiToNote(midi)
}

/** Primeira casa (0–11) onde a classe de altura aparece na corda. */
export const fretOf = (s: StringNumber, pc: PitchClass): number => mod12(pc - OPEN_MIDI[s])

// #endregion
