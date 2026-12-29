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

export const bpmInicial = (p: PlanoAceleracao): number => Math.min(p.alvo, limitarBpm(p.alvo * p.inicio))

/** Andamento ao entrar no compasso `n` desde o começo do treino: sobe um degrau por vez, sem passar do alvo. */
export function bpmSeguinte(atual: number, p: PlanoAceleracao, r: Ritmo, n: number): number {
    const sobe = n > 0 && n % compassosPorDegrau(r) === 0
    return Math.min(p.alvo, atual + (sobe ? DEGRAU_BPM : 0))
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

/** Voltas completas da progressão antes deste compasso. */
export const voltaDoCompasso = (r: Ritmo, compasso: number): number =>
    Math.floor(compasso / (r.progressao.compassosPorAcorde * r.progressao.acordes.length))

// #endregion
