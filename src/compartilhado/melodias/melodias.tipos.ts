// #region Melodia: notas com duração em tempos
export interface NotaMelodia {
    /** Altura MIDI; null = pausa. */
    midi: number | null
    /** Duração em tempos (1 = um clique do metrônomo). */
    tempos: number
    /** Dedo sugerido no teclado (1 = polegar). */
    dedo?: number
}

export interface Melodia {
    id: string
    titulo: string
    origem: string
    bpm: number
    /** Tempos por compasso. */
    compasso: number
    /** Tempos antes do primeiro compasso inteiro. */
    anacruse: number
    /** Classe de altura da tônica (tom maior). */
    tonica: number
    notas: readonly NotaMelodia[]
}
// #endregion
