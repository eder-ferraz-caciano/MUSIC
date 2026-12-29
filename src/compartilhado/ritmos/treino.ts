import { limitarBpm, temposDoCompasso } from '../metronomo-calculo'
import type { Ritmo } from './ritmos.tipos'

// #region Toque junto: começa lento e acelera por degraus até o andamento escolhido

export interface PlanoAceleracao {
    alvo: number
    /** Fração do alvo em que o treino começa (ex.: 0,6). */
    inicio: number
}

const DEGRAU_BPM = 4

/** Compassos em cada andamento antes de subir (os 2/4 são curtos: contam o dobro). */
export const compassosPorDegrau = (r: Ritmo): number => (temposDoCompasso(r.compasso) === 2 ? 8 : 4)

/** Andamento no compasso `n` do treino: sobe a cada degrau e para no alvo. */
export function bpmDoTreino(plano: PlanoAceleracao, r: Ritmo, n: number): number {
    const inicial = limitarBpm(plano.alvo * plano.inicio)
    const degraus = Math.floor(Math.max(0, n) / compassosPorDegrau(r))
    return Math.min(plano.alvo, inicial + degraus * DEGRAU_BPM)
}

// #endregion

// #region Contagem de entrada e progressão

/** Tempos contados antes de tocar: 1 compasso (2 no 2/4, para dar tempo de se preparar). */
export const temposDeContagem = (r: Ritmo): number => {
    const tempos = temposDoCompasso(r.compasso)
    return tempos === 2 ? 4 : tempos
}

/** Posição (índice) na lista de acordes para um compasso contado do início. */
export const acordeDoCompasso = (r: Ritmo, compasso: number): number =>
    Math.floor(compasso / r.progressao.compassosPorAcorde) % r.progressao.acordes.length

// #endregion
