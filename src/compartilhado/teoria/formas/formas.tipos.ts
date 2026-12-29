import type { StringNumber } from '../afinacao'
import type { PitchClass } from '../notas'

// #region Forma de acorde no braço: o que cada corda faz e com que dedo

export type DedoMao = 1 | 2 | 3 | 4

/** Corda que soa na forma (casa 0 = solta). */
export interface CordaForma {
    corda: StringNumber
    casa: number
    dedo?: DedoMao
    /** Semitons a partir da tônica. */
    intervalo: number
}

/** Um dedo deitado, da corda mais grave à mais aguda que ele cobre. */
export interface PestanaForma {
    casa: number
    dedo: DedoMao
    de: StringNumber
    ate: StringNumber
}

export type LetraCaged = 'C' | 'A' | 'G' | 'E' | 'D'
export type FamiliaForma = 'caged' | 'pestana' | 'triade' | 'drop2' | 'drop3'

/** 0 = fundamental (tônica no baixo), 1 = 1ª inversão… */
export type Inversao = 0 | 1 | 2 | 3

export interface FormaAcorde {
    id: string
    familia: FamiliaForma
    letra?: LetraCaged
    inversao: Inversao
    /** Da corda mais grave à mais aguda; as que faltam não tocam. */
    cordas: CordaForma[]
    pestana?: PestanaForma
    menorCasa: number
    maiorCasa: number
}

// #endregion

// #region Tipos de acorde com formas

export type IdQualidade = 'maior' | 'menor' | '7' | '7M' | 'm7' | 'm7b5' | 'dim7' | 'dim' | 'aum'

export interface Qualidade {
    id: IdQualidade
    nome: string
    /** Sufixo da cifra ("Am7" = A + m7). */
    sufixo: string
    intervalos: readonly number[]
}

export const QUALIDADES: readonly Qualidade[] = [
    { id: 'maior', nome: 'Maior', sufixo: '', intervalos: [0, 4, 7] },
    { id: 'menor', nome: 'Menor', sufixo: 'm', intervalos: [0, 3, 7] },
    { id: '7', nome: 'Dominante', sufixo: '7', intervalos: [0, 4, 7, 10] },
    { id: '7M', nome: 'Sétima maior', sufixo: 'maj7', intervalos: [0, 4, 7, 11] },
    { id: 'm7', nome: 'Menor com sétima', sufixo: 'm7', intervalos: [0, 3, 7, 10] },
    { id: 'm7b5', nome: 'Meio-diminuto', sufixo: 'm7♭5', intervalos: [0, 3, 6, 10] },
    { id: 'dim7', nome: 'Diminuto com sétima', sufixo: '°7', intervalos: [0, 3, 6, 9] },
    { id: 'dim', nome: 'Tríade diminuta', sufixo: '°', intervalos: [0, 3, 6] },
    { id: 'aum', nome: 'Tríade aumentada', sufixo: '+', intervalos: [0, 4, 8] },
]

export const QUALIDADE_POR_ID = Object.fromEntries(QUALIDADES.map((q) => [q.id, q])) as Record<IdQualidade, Qualidade>

/** Tônica + tipo pedido pelas telas. */
export interface PedidoForma {
    raiz: PitchClass
    qualidade: IdQualidade
}

// #endregion

// #region Alcance do instrumento

export interface AlcanceBraco {
    /** Última casa que as formas podem usar. */
    casaMaxima: number
    /** Daqui para cima o corpo do violão atrapalha a mão. */
    confortavelAte: number
    /** Mostra a mesma forma de novo uma oitava acima, quando cabe. */
    repeteOitava: boolean
}

export const ALCANCE = {
    violao: { casaMaxima: 15, confortavelAte: 12, repeteOitava: false },
    guitarra: { casaMaxima: 22, confortavelAte: 22, repeteOitava: true },
} as const satisfies Record<string, AlcanceBraco>

// #endregion
