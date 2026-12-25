import type { Timbre } from '../../compartilhado/audio'

// #region Diagnóstico inicial: duas perguntas decidem timbre e ponto de partida da trilha

export type Instrumento = 'violao-nylon' | 'violao-aco' | 'guitarra'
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
}

const TIMBRE: Record<Instrumento, Timbre> = { 'violao-nylon': 'nylon', 'violao-aco': 'steel', guitarra: 'electric' }

export function pontoDePartida(r: RespostasDiagnostico): PontoDePartida {
    const timbre = TIMBRE[r.instrumento]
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
]
export const OPCOES_EXPERIENCIA: readonly { valor: Experiencia; rotulo: string }[] = [
    { valor: 'nunca', rotulo: 'Nunca toquei' },
    { valor: 'alguns-acordes', rotulo: 'Sei alguns acordes' },
    { valor: 'toco-musicas', rotulo: 'Já toco músicas' },
]

// #endregion
