import { armazemSeguro } from '../../../compartilhado/armazenamento'
// #region Ritmo: desvio dos toques em relação ao clique, com latência calibrada

/** Toques para calibrar a latência (toque junto com o clique). */
export const TOQUES_CALIBRAGEM = 8
/** Janela "no tempo" depois de descontar a latência. */
export const TOLERANCIA_MS = 40
/** Calibragem só vale se os toques forem consistentes (dispersão menor que isto). */
export const DISPERSAO_MAX_MS = 60
/** Latência fora disto indica toque fora do clique, não atraso do aparelho. */
export const LATENCIA_MAX_MS = 300

export type Avaliacao = 'no-tempo' | 'adiantado' | 'atrasado'

/** Desvio (ms) do toque até o clique mais próximo; positivo = depois do clique. */
export function desvioMs(toqueS: number, cliquesS: readonly number[]): number | null {
    if (!cliquesS.length) return null
    let melhor = Infinity
    for (const c of cliquesS) {
        const d = (toqueS - c) * 1000
        if (Math.abs(d) < Math.abs(melhor)) melhor = d
    }
    return melhor
}

const mediana = (v: readonly number[]): number => {
    const o = [...v].sort((a, b) => a - b)
    const m = Math.floor(o.length / 2)
    return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2
}

/** Latência do aparelho = mediana dos desvios, se os toques foram consistentes; senão null. */
export function calibrarLatencia(desvios: readonly number[]): number | null {
    if (desvios.length < TOQUES_CALIBRAGEM) return null
    const o = [...desvios].sort((a, b) => a - b)
    const q1 = o[Math.floor(o.length / 4)]!
    const q3 = o[Math.floor((o.length * 3) / 4)]!
    if (q3 - q1 > DISPERSAO_MAX_MS) return null
    const lat = Math.round(mediana(o))
    return Math.abs(lat) <= LATENCIA_MAX_MS ? lat : null
}

/** Classifica um toque descontando a latência calibrada. */
export function avaliarToque(desvio: number, latenciaMs: number): Avaliacao {
    const real = desvio - latenciaMs
    if (Math.abs(real) <= TOLERANCIA_MS) return 'no-tempo'
    return real < 0 ? 'adiantado' : 'atrasado'
}

/** Percentual de toques no tempo (0–100). */
export const precisao = (avaliacoes: readonly Avaliacao[]): number =>
    avaliacoes.length ? Math.round((100 * avaliacoes.filter((a) => a === 'no-tempo').length) / avaliacoes.length) : 0

// #endregion

// #region Latência guardada no aparelho (cada fone/caixa tem a sua)
const CHAVE = 'roda:latencia-ms'
export const lerLatencia = (armazem: Pick<Storage, 'getItem'> = armazemSeguro): number | null => {
    const v = Number(armazem.getItem(CHAVE))
    return armazem.getItem(CHAVE) !== null && Number.isFinite(v) ? v : null
}
export const salvarLatencia = (ms: number, armazem: Pick<Storage, 'setItem'> = armazemSeguro) =>
    armazem.setItem(CHAVE, String(ms))
// #endregion
