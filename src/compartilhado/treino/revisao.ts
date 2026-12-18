// #region Repetição espaçada (caixas de Leitner)

/** Estado de um item: caixa (1–5) e último dia em que foi respondido (AAAA-MM-DD). */
export interface EstadoItem {
    caixa: number
    ultima: string
}

/** Chave do item (ex. "nota:C:5", "intervalo:7") → estado. */
export type Caixas = Record<string, EstadoItem>

/** Dias de espera por caixa: caixa 1 volta no mesmo dia, caixa 5 em duas semanas. */
export const INTERVALOS_CAIXA = [0, 1, 3, 7, 14] as const
export const CAIXA_MAXIMA = INTERVALOS_CAIXA.length

/** Dias entre duas datas AAAA-MM-DD (b − a). */
export function diasEntre(a: string, b: string): number {
    const utc = (s: string) => {
        const [ano, mes, dia] = s.split('-').map(Number)
        return Date.UTC(ano!, mes! - 1, dia!)
    }
    return Math.round((utc(b) - utc(a)) / 86_400_000)
}

/** Erro manda o item para a caixa 1; acerto sobe uma caixa (até a última). */
export function registrarResposta(caixas: Caixas, item: string, acerto: boolean, hoje: string): Caixas {
    const atual = caixas[item]?.caixa ?? 1
    const caixa = acerto ? Math.min(atual + 1, CAIXA_MAXIMA) : 1
    return { ...caixas, [item]: { caixa, ultima: hoje } }
}

/** Itens cuja espera da caixa já passou, os mais atrasados primeiro. */
export function itensParaHoje(caixas: Caixas, hoje: string): string[] {
    return Object.entries(caixas)
        .map(([item, e]) => ({ item, atraso: diasEntre(e.ultima, hoje) - INTERVALOS_CAIXA[e.caixa - 1]! }))
        .filter((x) => x.atraso >= 0)
        .sort((a, b) => b.atraso - a.atraso)
        .map((x) => x.item)
}

/** Valida caixas lidas do armazenamento, descartando entradas inválidas. */
export function lerCaixas(bruto: unknown): Caixas {
    if (!bruto || typeof bruto !== 'object') return {}
    const saida: Caixas = {}
    for (const [item, v] of Object.entries(bruto as Record<string, unknown>)) {
        const e = v as Partial<EstadoItem> | null
        if (
            e &&
            Number.isInteger(e.caixa) &&
            e.caixa! >= 1 &&
            e.caixa! <= CAIXA_MAXIMA &&
            typeof e.ultima === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(e.ultima)
        )
            saida[item] = { caixa: e.caixa!, ultima: e.ultima }
    }
    return saida
}

// #endregion
