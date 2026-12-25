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

// #region Rótulos do calendário: mês no topo de cada coluna que começa um mês, dia da semana nas linhas

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const diaDaSemana = (iso: string) => new Date(`${iso}T12:00:00`).getDay()

/** Rótulos das 7 linhas (dia da semana) e das colunas (mês quando muda). */
export function rotulosCalendario(quadros: readonly { data: string }[]): { linhas: string[]; colunas: string[] } {
    const linhas = quadros.slice(0, 7).map((q) => SEMANA[diaDaSemana(q.data)]!)
    const colunas: string[] = []
    let anterior = -1
    for (let c = 0; c * 7 < quadros.length; c++) {
        const mes = Number(quadros[c * 7]!.data.slice(5, 7)) - 1
        colunas.push(mes !== anterior ? MESES[mes]! : '')
        anterior = mes
    }
    return { linhas, colunas }
}

// #endregion

// #region Dia 1 × hoje: primeira medição contra a mais recente, com frase de leitura

export interface Comparacao {
    primeiro: { data: string; valor: number }
    hoje: { data: string; valor: number }
    diferenca: number
    dias: number
    frase: string
}

const diasEntre = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

/** Compara o primeiro dia medido com o último; null com menos de dois dias. */
export function diaUmXHoje(serie: readonly { data: string; valor: number }[], unidade: string): Comparacao | null {
    if (serie.length < 2) return null
    const primeiro = serie[0]!
    const hoje = serie[serie.length - 1]!
    const diferenca = hoje.valor - primeiro.valor
    const dias = diasEntre(primeiro.data, hoje.data)
    const periodo = dias >= 14 ? `${Math.round(dias / 7)} semanas` : `${dias} ${dias === 1 ? 'dia' : 'dias'}`
    const frase =
        diferenca > 0
            ? `Subiu ${diferenca} ${unidade} em ${periodo}.`
            : diferenca < 0
              ? `Caiu ${-diferenca} ${unidade} em ${periodo}: normal em dia cansado, siga no ritmo.`
              : `Mesmo valor depois de ${periodo}: hora de apertar um pouco a meta.`
    return { primeiro, hoje, diferenca, dias, frase }
}

// #endregion

// #region Eixo dos gráficos

/** Topo do eixo Y: fixo (ex.: 100%) ou os dados com folga de 15% (mínimo 10). */
export const topoDoEixo = (valores: readonly number[], fixo?: number): number => fixo ?? Math.max(10, ...valores) * 1.15

// #endregion
