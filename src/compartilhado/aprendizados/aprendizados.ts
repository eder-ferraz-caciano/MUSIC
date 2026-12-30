import { NAIPES, type Extensao, type Naipe } from '../teoria'

// #region Cursos de Teclado e Vozes: aulas na ordem

export const CURSOS_IDS = ['teclado', 'vozes'] as const
export type IdCurso = (typeof CURSOS_IDS)[number]

export interface Aula {
    id: string
    titulo: string
    resumo: string
}

export interface Curso {
    id: IdCurso
    titulo: string
    descricao: string
    rota: string
    aulas: readonly Aula[]
}

export const CURSOS: Record<IdCurso, Curso> = {
    teclado: {
        id: 'teclado',
        titulo: 'Teclado',
        descricao: 'Da primeira tecla ao acorde com as duas mãos',
        rota: '/licoes/teclado',
        aulas: [
            { id: 'teclas', titulo: 'Conhecer as teclas', resumo: 'Ache qualquer nota' },
            { id: 'maos', titulo: 'Mãos e dedos', resumo: 'Cinco notas em cada mão' },
            { id: 'melodias', titulo: 'Primeiras melodias', resumo: 'O app espera você' },
            { id: 'acordes', titulo: 'Acordes e inversões', resumo: 'Em todos os tons' },
            { id: 'duas-maos', titulo: 'Duas mãos', resumo: 'Baixo e acorde juntos' },
            { id: 'escalas', titulo: 'Escalas com os dedos certos', resumo: 'A passagem do polegar' },
        ],
    },
    vozes: {
        id: 'vozes',
        titulo: 'Vozes',
        descricao: 'Respirar, afinar e cantar a sua parte no coral ou na banda',
        rota: '/licoes/vozes',
        aulas: [
            { id: 'respiracao', titulo: 'Corpo e respiração', resumo: 'O ar que segura a nota' },
            { id: 'afinacao', titulo: 'Afinar a voz', resumo: 'Ouça, cante e sustente' },
            { id: 'extensao', titulo: 'Sua extensão', resumo: 'Do grave ao agudo, e o naipe' },
            { id: 'aquecimento', titulo: 'Aquecimento', resumo: 'Exercícios que sobem de tom' },
            { id: 'coral', titulo: 'Vozes do coral', resumo: 'Cante a sua entre as outras' },
            { id: 'segunda-voz', titulo: 'Segunda voz', resumo: 'Terça acima ou abaixo' },
        ],
    },
}

export const rotaDaAula = (curso: IdCurso, aula: string): string => `${CURSOS[curso].rota}/${aula}`

/** Aula do endereço; sem ela (ou desconhecida), a primeira. */
export const aulaPorId = (curso: IdCurso, id?: string): Aula =>
    CURSOS[curso].aulas.find((a) => a.id === id) ?? CURSOS[curso].aulas[0]!

/** Aula depois desta; undefined na última. */
export const aulaSeguinte = (curso: IdCurso, id: string): Aula | undefined => {
    const { aulas } = CURSOS[curso]
    return aulas[aulas.findIndex((a) => a.id === id) + 1]
}

/** Aulas antes do ponto de partida: a pessoa já sabe, sem contar como feitas. */
export const aulasPuladas = (curso: IdCurso, inicio?: string): string[] => {
    const ids = CURSOS[curso].aulas.map((a) => a.id)
    return ids.slice(0, Math.max(0, ids.indexOf(inicio ?? '')))
}

/** Próxima por fazer: do ponto de partida em diante e, no fim, as que ficaram para trás. */
export function proximaPorFazer(curso: IdCurso, concluidas: readonly string[], inicio?: string): Aula | undefined {
    const puladas = aulasPuladas(curso, inicio)
    const faltam = CURSOS[curso].aulas.filter((a) => !concluidas.includes(a.id))
    return faltam.find((a) => !puladas.includes(a.id)) ?? faltam[0]
}

// #endregion

// #region Dados salvos: aulas concluídas e a voz da pessoa

export interface VozDoAluno {
    naipe?: Naipe
    extensao?: Extensao
}

export interface DadosAprendizados {
    concluidas: Record<IdCurso, string[]>
    /** Aula de partida de quem já sabia algo; ausente = a primeira. */
    inicio: Partial<Record<IdCurso, string>>
    voz: VozDoAluno
}

const altura = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 24 && v <= 96

/** Lê o que foi salvo, descartando o que não reconhece. */
export function lerAprendizados(bruto: string | null): DadosAprendizados {
    const dados: DadosAprendizados = { concluidas: { teclado: [], vozes: [] }, inicio: {}, voz: {} }
    try {
        const o = JSON.parse(bruto ?? '{}') as {
            concluidas?: Partial<Record<IdCurso, unknown>>
            inicio?: Partial<Record<IdCurso, unknown>>
            voz?: { naipe?: unknown; extensao?: { grave?: unknown; aguda?: unknown } }
        } | null
        for (const curso of CURSOS_IDS) {
            const inicio = CURSOS[curso].aulas.find((a) => a.id === o?.inicio?.[curso])
            if (inicio) dados.inicio[curso] = inicio.id
            const salvas = o?.concluidas?.[curso]
            if (Array.isArray(salvas))
                dados.concluidas[curso] = CURSOS[curso].aulas.map((a) => a.id).filter((id) => salvas.includes(id))
        }
        dados.voz.naipe = NAIPES.find((n) => n === o?.voz?.naipe)
        const { grave, aguda } = o?.voz?.extensao ?? {}
        if (altura(grave) && altura(aguda) && grave < aguda) dados.voz.extensao = { grave, aguda }
    } catch {
        /* mantém vazio */
    }
    return dados
}

/** Une as aulas de outra aba; aula concluída nunca volta atrás. A voz fica a mais recente (`local`). */
export function mesclarAprendizados(salvo: DadosAprendizados, local: DadosAprendizados): DadosAprendizados {
    const unir = (c: IdCurso) => [...new Set([...salvo.concluidas[c], ...local.concluidas[c]])]
    return {
        concluidas: { teclado: unir('teclado'), vozes: unir('vozes') },
        inicio: { ...salvo.inicio, ...local.inicio },
        voz: { naipe: local.voz.naipe ?? salvo.voz.naipe, extensao: local.voz.extensao ?? salvo.voz.extensao },
    }
}

// #endregion
