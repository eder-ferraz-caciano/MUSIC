// #region Padrões de batida (mão direita): contrato usado por músicas, trilha e animação

/** Golpe de uma subdivisão: para baixo, para cima ou pausa (mão passa sem tocar). */
export type Golpe = 'baixo' | 'cima' | 'pausa'

/** Padrão de batida: golpes em colcheias ao longo de um compasso. */
export interface PadraoBatida {
    id: IdBatida
    nome: string
    descricao: string
    /** Tempos por compasso (4 = 4/4, 3 = 3/4). */
    tempos: number
    /** Golpes por compasso, em colcheias (tempos × 2). */
    golpes: readonly Golpe[]
}

export type IdBatida = 'quatro-baixo' | 'oito-baixo' | 'basica' | 'pop' | 'valsa' | 'balada'

const B = 'baixo' as const
const C = 'cima' as const
const P = 'pausa' as const

export const BATIDAS: Record<IdBatida, PadraoBatida> = {
    'quatro-baixo': {
        id: 'quatro-baixo',
        nome: '4 para baixo',
        descricao: 'Um golpe para baixo em cada tempo — a primeira batida de todo iniciante.',
        tempos: 4,
        golpes: [B, P, B, P, B, P, B, P],
    },
    'oito-baixo': {
        id: 'oito-baixo',
        nome: 'Colcheias para baixo',
        descricao: 'Oito golpes para baixo por compasso: o "chug" abafado do rock.',
        tempos: 4,
        golpes: [B, B, B, B, B, B, B, B],
    },
    basica: {
        id: 'basica',
        nome: 'Baixo-cima',
        descricao: 'Para baixo no tempo, para cima no contratempo.',
        tempos: 4,
        golpes: [B, C, B, C, B, C, B, C],
    },
    pop: {
        id: 'pop',
        nome: 'Pop (↓ ↓↑ ↑↓↑)',
        descricao: 'A batida mais usada no violão pop.',
        tempos: 4,
        golpes: [B, P, B, C, P, C, B, C],
    },
    valsa: {
        id: 'valsa',
        nome: 'Valsa (3/4)',
        descricao: 'Um-dois-três: baixo forte no 1, baixo-cima no 2 e no 3.',
        tempos: 3,
        golpes: [B, P, B, C, B, C],
    },
    balada: {
        id: 'balada',
        nome: 'Balada',
        descricao: 'Calma e cheia: baixo, baixo-cima, cima-baixo.',
        tempos: 4,
        golpes: [B, P, B, C, P, C, B, P],
    },
}

/** Índice do golpe (colcheia) ativo num instante, dado o andamento. */
export const golpeNoInstante = (padrao: PadraoBatida, bpm: number, segundos: number): number =>
    Math.floor((segundos * bpm * 2) / 60) % padrao.golpes.length

// #endregion
