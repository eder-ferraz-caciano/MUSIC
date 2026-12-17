// #region Notas: nomes cromáticos e classes de altura (0 = C … 11 = B)

/** Os 12 nomes cromáticos, sempre com sustenido. */
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

export type NoteName = (typeof NOTE_NAMES)[number]

/** Classe de altura: inteiro de 0 a 11. */
export type PitchClass = number

/** Módulo 12 sempre positivo. */
export const mod12 = (n: number): PitchClass => ((n % 12) + 12) % 12

/** Nome da nota a partir da classe de altura. */
export const noteName = (pc: number): NoteName => NOTE_NAMES[mod12(pc)]!

/** Nota em notação científica a partir do número MIDI (60 = C4). */
export const midiToNote = (midi: number): string => `${noteName(midi)}${Math.floor(midi / 12) - 1}`

// #endregion
