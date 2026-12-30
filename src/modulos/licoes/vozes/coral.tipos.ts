import type { NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'
import type { Naipe } from '../../../compartilhado/teoria'

// #region Peças do coral

/** Escrita curta de soprano, contralto, tenor e baixo: "71 72/2 -/2" (nota MIDI/tempos). */
export type QuatroVozes = readonly [string, string, string, string]

interface BasePeca {
    id: string
    titulo: string
    descricao: string
    bpm: number
    /** Tempos por compasso. */
    compasso: number
    /** Tempos antes do primeiro compasso inteiro. */
    anacruse: number
    /** Classe de altura da tônica (tom maior). */
    tonica: number
    /** Tempo em que cada frase começa, igual nas quatro vozes; ausente = peça sem divisão. */
    frases?: readonly number[]
}
export interface DadosPeca extends BasePeca {
    vozes: QuatroVozes
}
export interface PecaCoral extends BasePeca {
    vozes: Record<Naipe, readonly NotaMelodia[]>
}

// #endregion
