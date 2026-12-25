import { diaAnterior } from '../../compartilhado/treino/sequencia'

// #region Histórico de medições (trocas/min e ritmo) — puro, sem Vue

export type TipoMedicao = 'troca' | 'ritmo'

export interface Medicao {
    /** AAAA-MM-DD */
    data: string
    tipo: TipoMedicao
    /** Par de acordes ("G→C") para trocas; "ritmo" para o treino de ritmo. */
    chave: string
    valor: number
}

export const MAX_MEDICOES = 500

/** Acrescenta uma medição, mantendo só as últimas MAX_MEDICOES. */
export const registrar = (log: readonly Medicao[], m: Medicao): Medicao[] => [...log, m].slice(-MAX_MEDICOES)

/** Melhor valor por dia de uma série (para o gráfico de linha). */
export function seriePorDia(
    log: readonly Medicao[],
    tipo: TipoMedicao,
    chave?: string,
): { data: string; valor: number }[] {
    const melhor = new Map<string, number>()
    for (const m of log) {
        if (m.tipo !== tipo || (chave && m.chave !== chave)) continue
        melhor.set(m.data, Math.max(melhor.get(m.data) ?? -Infinity, m.valor))
    }
    return [...melhor].sort(([a], [b]) => a.localeCompare(b)).map(([data, valor]) => ({ data, valor }))
}

/** Pares de troca já medidos, do mais treinado ao menos. */
export function paresMedidos(log: readonly Medicao[]): string[] {
    const n = new Map<string, number>()
    for (const m of log) if (m.tipo === 'troca') n.set(m.chave, (n.get(m.chave) ?? 0) + 1)
    return [...n].sort((a, b) => b[1] - a[1]).map(([k]) => k)
}

/** Primeiro × melhor da série: a evolução em uma frase. */
export function ganho(serie: readonly { valor: number }[]): { primeiro: number; melhor: number } | null {
    if (!serie.length) return null
    return { primeiro: serie[0]!.valor, melhor: Math.max(...serie.map((p) => p.valor)) }
}

/** Calendário de prática: `semanas` colunas × 7 dias, terminando hoje (mais antigo primeiro). */
export function calendarioPratica(
    dias: readonly string[],
    hoje: string,
    semanas = 12,
): { data: string; praticou: boolean }[] {
    const set = new Set(dias)
    const lista: { data: string; praticou: boolean }[] = []
    let d = hoje
    for (let i = 0; i < semanas * 7; i++) {
        lista.push({ data: d, praticou: set.has(d) })
        d = diaAnterior(d)
    }
    return lista.reverse()
}

// #endregion
