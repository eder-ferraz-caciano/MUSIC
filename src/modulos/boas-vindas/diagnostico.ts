import { CURSOS, rotaDaAula, type IdCurso } from '../../compartilhado/aprendizados/aprendizados'
import type { Timbre } from '../../compartilhado/audio'

// #region Diagnóstico inicial: duas perguntas decidem timbre e ponto de partida da trilha

export type Instrumento = 'violao-nylon' | 'violao-aco' | 'guitarra' | 'teclado' | 'voz'
export type Experiencia = 'nunca' | 'alguns-acordes' | 'toco-musicas'

export interface RespostasDiagnostico {
    instrumento: Instrumento
    experiencia: Experiencia
}

export interface PontoDePartida {
    timbre: Timbre
    /** Primeiro dia da trilha recomendado (quem já sabe os acordes abertos começa nas batidas). */
    dia: number
    rota: string
    explicacao: string
    /** Teclado e voz têm curso próprio, fora da trilha de 7 dias. */
    curso?: IdCurso
    /** Aula em que o curso começa. */
    aula?: string
}

const TIMBRE: Record<Instrumento, Timbre> = {
    'violao-nylon': 'nylon',
    'violao-aco': 'steel',
    guitarra: 'electric',
    teclado: 'piano',
    voz: 'piano',
}

/** Aula em que cada experiência começa, nos cursos fora das cordas. */
const PRIMEIRA_AULA: Record<IdCurso, Record<Experiencia, string>> = {
    teclado: { nunca: 'teclas', 'alguns-acordes': 'acordes', 'toco-musicas': 'duas-maos' },
    vozes: { nunca: 'respiracao', 'alguns-acordes': 'extensao', 'toco-musicas': 'coral' },
}
const CURSO_DO_INSTRUMENTO: Partial<Record<Instrumento, IdCurso>> = { teclado: 'teclado', voz: 'vozes' }

export function pontoDePartida(r: RespostasDiagnostico): PontoDePartida {
    const timbre = TIMBRE[r.instrumento]
    const curso = CURSO_DO_INSTRUMENTO[r.instrumento]
    if (curso) {
        const id = PRIMEIRA_AULA[curso][r.experiencia]
        const aula = CURSOS[curso].aulas.find((a) => a.id === id)!
        const antes = r.experiencia === 'nunca' ? '' : ' As aulas anteriores ficam abertas.'
        return {
            timbre,
            curso,
            aula: id,
            dia: 1,
            rota: rotaDaAula(curso, id),
            explicacao: `Começamos por “${aula.titulo}”.${antes}`,
        }
    }
    if (r.experiencia === 'nunca')
        return { timbre, dia: 1, rota: '/trilha/dia/1', explicacao: 'Começamos do começo: postura, cordas e afinação.' }
    if (r.experiencia === 'alguns-acordes')
        return {
            timbre,
            dia: 5,
            rota: '/trilha/dia/5',
            explicacao:
                'Você já tem os acordes abertos: começamos nas batidas. Os dias 1 a 4 ficam abertos para revisar, e uma troca cronometrada vira seu aquecimento.',
        }
    return {
        timbre,
        dia: 6,
        rota: '/trilha/dia/6',
        explicacao:
            'Você já toca: medimos seu ritmo pelos seus toques na tela, no clique do metrônomo, e seguimos para as trocas no tempo e as músicas.',
    }
}

export const OPCOES_INSTRUMENTO: readonly { valor: Instrumento; rotulo: string }[] = [
    { valor: 'violao-nylon', rotulo: 'Violão de nylon' },
    { valor: 'violao-aco', rotulo: 'Violão de aço' },
    { valor: 'guitarra', rotulo: 'Guitarra' },
    { valor: 'teclado', rotulo: 'Teclado' },
    { valor: 'voz', rotulo: 'Minha voz' },
]
export const OPCOES_EXPERIENCIA: readonly { valor: Experiencia; rotulo: string }[] = [
    { valor: 'nunca', rotulo: 'Nunca toquei' },
    { valor: 'alguns-acordes', rotulo: 'Sei alguns acordes' },
    { valor: 'toco-musicas', rotulo: 'Já toco músicas' },
]

const EXPERIENCIA_VOZ: typeof OPCOES_EXPERIENCIA = [
    { valor: 'nunca', rotulo: 'Nunca cantei' },
    { valor: 'alguns-acordes', rotulo: 'Canto de vez em quando' },
    { valor: 'toco-musicas', rotulo: 'Canto em coral ou banda' },
]
/** Quem canta não "toca músicas": as mesmas três etapas, com palavras próprias. */
export const opcoesExperiencia = (i: Instrumento) => (i === 'voz' ? EXPERIENCIA_VOZ : OPCOES_EXPERIENCIA)

// #endregion
