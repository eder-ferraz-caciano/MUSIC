import type { Compasso } from '../metronomo-calculo'
import type { Timbre } from '../audio'

// #region Golpes da mão direita

/** O que a mão direita faz numa célula da grade. */
export type AcaoGolpe =
    | 'baixo'
    /** Para baixo só nas cordas agudas (o baixo já foi tocado à parte). */
    | 'baixo-agudo'
    | 'cima'
    | 'abafado-baixo'
    | 'abafado-cima'
    /** Polegar (ou palheta) no baixo do acorde. */
    | 'polegar'
    /** Polegar no baixo alternado (a quinta, quando dá). */
    | 'polegar-alternado'
    /** Indicador, médio e anelar puxam juntos. */
    | 'dedos'
    | 'polegar-dedos'
    | 'alternado-dedos'
    | 'indicador'
    | 'medio'
    | 'anelar'
    /** A mão passa sem tocar: o que soava continua. */
    | 'passa'

export interface GolpeRitmo {
    acao: AcaoGolpe
    acento: boolean
    /** Nota curta: a mão abafa as cordas logo depois (silêncio de verdade). */
    curto: boolean
}

// #endregion

// #region Ritmo

export type IdRitmo =
    | 'primeira-batida'
    | 'marcha'
    | 'valsa'
    | 'balada'
    | 'pop'
    | 'pop-rock'
    | 'country'
    | 'seis-por-oito'
    | 'valsa-dedilhada'
    | 'balada-dedilhada'
    | 'reggae'
    | 'blues-shuffle'
    | 'xote'
    | 'sertanejo'
    | 'forro'
    | 'baiao'
    | 'mpb'
    | 'axe'
    | 'bossa-nova'
    | 'pagode'
    | 'samba'
    | 'funk'

export type OrigemRitmo = 'brasil' | 'mundo'
export type TecnicaRitmo = 'batida' | 'dedilhado' | 'baixo-e-batida'
export type NivelRitmo = 1 | 2 | 3 | 4

/**
 * Levada da banda na mesma grade: `x` toca a peça da linha, `-` nada; maiúscula é forte.
 * Na caixa, `a` é o aro; no chimbal, `o` é aberto e `c` é o prato de condução.
 * No baixo, `R` é a tônica e `Q` a quinta.
 */
export interface BandaRitmo {
    bumbo: string
    caixa: string
    chimbal: string
    baixo: string
}

export interface ProgressaoRitmo {
    /** Ids de acorde do dicionário, na ordem em que soam. */
    acordes: readonly string[]
    compassosPorAcorde: number
    descricao: string
}

export interface Ritmo {
    id: IdRitmo
    nome: string
    origem: OrigemRitmo
    nivel: NivelRitmo
    tecnica: TecnicaRitmo
    compasso: Compasso
    /** Células por tempo: 2 = colcheias, 4 = semicolcheias. */
    porTempo: 2 | 4
    /** Fração do par que a primeira nota ocupa: 0,5 = reto; 0,67 = shuffle (tercina). */
    suingue: number
    golpes: readonly GolpeRitmo[]
    banda: BandaRitmo
    /** Andamento típico (no 6/8, em colcheias por minuto). */
    bpm: number
    /** Timbre em que o estilo soa mais natural. */
    timbre: Timbre
    progressao: ProgressaoRitmo
    resumo: string
    /** Como sentir o pulso do estilo. */
    sentir: string
    dicas: readonly string[]
}

// #endregion
