// #region Limites e compassos do metrônomo (lógica pura)

export const BPM_MIN = 40
export const BPM_MAX = 220

export type Compasso = '2/4' | '3/4' | '4/4' | '6/8'

export const COMPASSOS: readonly Compasso[] = ['2/4', '3/4', '4/4', '6/8']

/** Tempos por compasso (6/8 conta as seis colcheias, fortes no 1 e no 4). */
export const temposDoCompasso = (c: Compasso): number => Number(c.split('/')[0])

/** Tempo forte (1) ou acento secundário do 6/8 (4). */
export const ehTempoForte = (c: Compasso, tempo: number): boolean => tempo === 0 || (c === '6/8' && tempo === 3)

/** Mantém o BPM inteiro dentro de 40–220. */
export const limitarBpm = (bpm: number): number =>
    Number.isFinite(bpm) ? Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(bpm))) : BPM_MIN

/** Nome italiano do andamento. */
export const nomeAndamento = (bpm: number): string => {
    if (bpm < 60) return 'Largo'
    if (bpm < 76) return 'Adagio'
    if (bpm < 108) return 'Andante'
    if (bpm < 120) return 'Moderato'
    if (bpm < 168) return 'Allegro'
    return 'Presto'
}

// #endregion

// #region Tap tempo: média dos intervalos dos últimos toques

export const TAP_RESET_MS = 2000
const TAP_MAX_TOQUES = 6

/** Cria um contador de toques; tocar() devolve o BPM estimado ou null. */
export const criarTapTempo = () => {
    let toques: number[] = []
    return {
        tocar(agora: number): number | null {
            const ultimo = toques[toques.length - 1]
            if (ultimo !== undefined && agora - ultimo > TAP_RESET_MS) toques = []
            toques = [...toques, agora].slice(-TAP_MAX_TOQUES)
            if (toques.length < 2) return null
            const media = (toques[toques.length - 1]! - toques[0]!) / (toques.length - 1)
            return limitarBpm(60000 / media)
        },
        limpar() {
            toques = []
        },
    }
}

// #endregion

// #region Passo do metrônomo: o relógio anda em colcheias (golpes da batida)

export interface PassoMetronomo {
    /** Colcheia no compasso (0..tempos×2−1): índice do golpe da batida. */
    golpe: number
    /** Tempo no compasso (0-based). */
    tempo: number
    /** Compassos completos desde o início. */
    compasso: number
    /** true na colcheia que cai no tempo (clique principal). */
    ehTempo: boolean
}

/** Converte o contador global de colcheias em golpe/tempo/compasso. */
export function passoDoMetronomo(colcheia: number, c: Compasso): PassoMetronomo {
    const porCompasso = temposDoCompasso(c) * 2
    const golpe = colcheia % porCompasso
    return {
        golpe,
        tempo: Math.floor(golpe / 2),
        compasso: Math.floor(colcheia / porCompasso),
        ehTempo: golpe % 2 === 0,
    }
}

// #endregion
