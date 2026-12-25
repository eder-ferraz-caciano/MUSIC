// #region Datas e sequência diária de prática

/** Data local no formato AAAA-MM-DD. */
export const dataLocal = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Dia anterior a uma data AAAA-MM-DD. */
export function diaAnterior(data: string): string {
    const [a, m, d] = data.split('-').map(Number)
    return new Date(Date.UTC(a!, m! - 1, d! - 1)).toISOString().slice(0, 10)
}

/** Dias seguidos praticados até hoje (ou até ontem, se hoje ainda não praticou). */
export function sequenciaDiaria(dias: readonly string[], hoje: string): number {
    const set = new Set(dias)
    let dia = set.has(hoje) ? hoje : diaAnterior(hoje)
    let n = 0
    while (set.has(dia)) {
        n++
        dia = diaAnterior(dia)
    }
    return n
}

/** Meta padrão da semana flexível: dias de prática em 7 (perder um dia não zera nada). */
export const META_SEMANAL = 3

/** Dias praticados na janela dos últimos 7 dias (hoje incluído). */
export function diasNaSemana(dias: readonly string[], hoje: string): number {
    const set = new Set(dias)
    let dia = hoje
    let n = 0
    for (let i = 0; i < 7; i++) {
        if (set.has(dia)) n++
        dia = diaAnterior(dia)
    }
    return n
}

/** Acrescenta o dia sem duplicar, mantendo os últimos 400. */
export const marcarDia = (dias: readonly string[], hoje: string): string[] =>
    dias.includes(hoje) ? [...dias] : [...dias, hoje].sort().slice(-400)

// #endregion
