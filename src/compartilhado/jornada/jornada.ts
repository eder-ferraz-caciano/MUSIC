// #region Jornada do iniciante: regras puras (XP, níveis, conquistas, trilha)

export const TOTAL_DIAS_TRILHA = 7

/** Estado salvo da jornada. */
export interface DadosJornada {
    xp: number
    /** Dias da trilha concluídos (1–7). */
    diasConcluidos: number[]
    /** Passos concluídos ("d2-1"): cada um dá XP só uma vez. */
    passosConcluidos: string[]
    /** Ids de acordes (chordById) aprendidos. */
    acordes: string[]
    /** Ids de músicas tocadas até o fim. */
    musicas: string[]
    /** Melhor nº de trocas/min por par ("G→C"). */
    recordesTroca: Record<string, number>
    afinou: boolean
    /** Dias (AAAA-MM-DD) com prática na trilha. */
    dias: string[]
    /** Conquista → data ISO em que foi desbloqueada. */
    conquistas: Record<string, string>
}

export const jornadaVazia = (): DadosJornada => ({
    xp: 0,
    diasConcluidos: [],
    passosConcluidos: [],
    acordes: [],
    musicas: [],
    recordesTroca: {},
    afinou: false,
    dias: [],
    conquistas: {},
})

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)
const textos = (v: unknown): string[] =>
    Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length > 0))] : []

/** Lê a jornada salva, tolerando JSON inválido ou campos ruins. */
export function lerJornada(bruto: string | null): DadosJornada {
    const d = jornadaVazia()
    try {
        const s: unknown = JSON.parse(bruto ?? '{}')
        if (!s || typeof s !== 'object' || Array.isArray(s)) return d
        const o = s as Record<string, unknown>
        d.xp = num(o.xp)
        if (Array.isArray(o.diasConcluidos))
            d.diasConcluidos = [...new Set(o.diasConcluidos.map(num))].filter((n) => n >= 1 && n <= TOTAL_DIAS_TRILHA)
        d.passosConcluidos = textos(o.passosConcluidos)
        d.acordes = textos(o.acordes)
        d.musicas = textos(o.musicas)
        d.dias = textos(o.dias).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x))
        d.afinou = o.afinou === true
        if (o.recordesTroca && typeof o.recordesTroca === 'object')
            for (const [k, v] of Object.entries(o.recordesTroca)) if (num(v) > 0) d.recordesTroca[k] = num(v)
        if (o.conquistas && typeof o.conquistas === 'object')
            for (const [k, v] of Object.entries(o.conquistas)) if (typeof v === 'string') d.conquistas[k] = v
    } catch {
        /* mantém vazio */
    }
    return d
}

// #endregion

// #region Níveis: ir do nível n ao n+1 custa 100·n XP

/** XP acumulado necessário para chegar ao nível n (1 → 0, 2 → 100, 3 → 300…). */
export const xpMinimoDoNivel = (n: number): number => 50 * n * (n - 1)

export interface ProgressoNivel {
    nivel: number
    /** XP dentro do nível atual. */
    atual: number
    /** XP total do nível atual até o próximo. */
    necessario: number
}

export function progressoNivel(xp: number): ProgressoNivel {
    let nivel = 1
    while (xp >= xpMinimoDoNivel(nivel + 1)) nivel++
    return { nivel, atual: xp - xpMinimoDoNivel(nivel), necessario: 100 * nivel }
}

// #endregion

// #region Conquistas declarativas

/** Contexto avaliado pelas conquistas. */
export interface ContextoConquistas {
    acordes: number
    musicas: number
    diasSeguidos: number
    melhorTroca: number
    afinou: boolean
    diasConcluidos: number
}

export interface Conquista {
    id: string
    titulo: string
    descricao: string
    teste: (c: ContextoConquistas) => boolean
}

export const CONQUISTAS: readonly Conquista[] = [
    { id: 'afinou', titulo: 'Afinou o violão', descricao: 'Afinou o violão antes de tocar', teste: (c) => c.afinou },
    { id: 'acorde-1', titulo: 'Primeiro acorde', descricao: 'Aprendeu um acorde', teste: (c) => c.acordes >= 1 },
    { id: 'acordes-5', titulo: '5 acordes', descricao: 'Sabe 5 acordes', teste: (c) => c.acordes >= 5 },
    {
        id: 'dia-1',
        titulo: 'Primeiro dia',
        descricao: 'Concluiu um dia da trilha',
        teste: (c) => c.diasConcluidos >= 1,
    },
    {
        id: 'seguidos-3',
        titulo: '3 dias seguidos',
        descricao: 'Praticou 3 dias seguidos',
        teste: (c) => c.diasSeguidos >= 3,
    },
    {
        id: 'trocas-20',
        titulo: 'Mão rápida',
        descricao: 'Recorde de 20+ trocas/min',
        teste: (c) => c.melhorTroca >= 20,
    },
    { id: 'musica-1', titulo: 'Primeira música', descricao: 'Tocou uma música inteira', teste: (c) => c.musicas >= 1 },
    {
        id: 'trilha',
        titulo: 'Trilha completa',
        descricao: 'Concluiu os 7 dias',
        teste: (c) => c.diasConcluidos >= TOTAL_DIAS_TRILHA,
    },
]

export const conquistaPorId = (id: string): Conquista | undefined => CONQUISTAS.find((c) => c.id === id)

/** Ids das conquistas desbloqueadas num contexto. */
export const avaliarConquistas = (c: ContextoConquistas): string[] =>
    CONQUISTAS.filter((q) => q.teste(c)).map((q) => q.id)

/** Conquistas mais recentes primeiro. */
export const conquistasRecentes = (salvas: Record<string, string>, limite = 3): Conquista[] =>
    Object.entries(salvas)
        .sort((a, b) => b[1].localeCompare(a[1]))
        .map(([id]) => conquistaPorId(id))
        .filter((q): q is Conquista => !!q)
        .slice(0, limite)

// #endregion

// #region Trilha e textos

/** Chave do recorde de troca de um par ("G→C"). */
export const chaveTroca = (de: string, para: string): string => `${de}→${para}`

/** Dia liberado: o 1º, um já concluído (revisão) ou o seguinte a um concluído. */
export const diaLiberado = (dia: number, concluidos: readonly number[]): boolean =>
    dia === 1 || concluidos.includes(dia) || concluidos.includes(dia - 1)

/** Próximo dia a fazer (o primeiro não concluído; 7 se tudo feito). */
export const diaAtual = (concluidos: readonly number[]): number => {
    for (let d = 1; d <= TOTAL_DIAS_TRILHA; d++) if (!concluidos.includes(d)) return d
    return TOTAL_DIAS_TRILHA
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

/** "Você já sabe N acordes e M músicas". */
export const fraseSabe = (acordes: number, musicas: number): string =>
    `Você já sabe ${plural(acordes, 'acorde', 'acordes')} e ${plural(musicas, 'música', 'músicas')}`

/** Trocas por minuto, dado o total e a duração em segundos. */
export const trocasPorMinuto = (trocas: number, segundos: number): number =>
    segundos > 0 ? Math.round((trocas * 60) / segundos) : 0

// #endregion
