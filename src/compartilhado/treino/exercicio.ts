import {
    chaveNota,
    chaveOuvido,
    gerarPerguntaNota,
    gerarPerguntaOuvido,
    type PerguntaNota,
    type PerguntaOuvido,
    type Rng,
} from './perguntas'
import type { ModoTreino } from './estatisticas.estado'

// #region Exercício curto ao fim de cada lição

/** Tipo de exercício de cada lição. */
export type TipoExercicio = 'notas' | 'acordes' | 'intervalos'

export type PerguntaExercicio = { tipo: 'nota'; pergunta: PerguntaNota } | { tipo: 'ouvido'; pergunta: PerguntaOuvido }

export const TOTAL_EXERCICIO = 5
export const MINIMO_APROVACAO = 3

/** Tentativas para achar uma pergunta inédita antes de aceitar repetição. */
const TENTATIVAS_INEDITA = 30

/** Gera N perguntas de nível iniciante, sem repetir a anterior e evitando repetir na sessão. */
export function gerarExercicio(tipo: TipoExercicio, rng: Rng, total = TOTAL_EXERCICIO): PerguntaExercicio[] {
    const lista: PerguntaExercicio[] = []
    const vistas = new Set<string>()
    const gerar = (ant: PerguntaExercicio | undefined): PerguntaExercicio => {
        if (tipo === 'notas')
            return {
                tipo: 'nota',
                pergunta: gerarPerguntaNota('iniciante', rng, ant?.tipo === 'nota' ? ant.pergunta : undefined),
            }
        const modo = tipo === 'acordes' ? 'maior-menor' : 'intervalos'
        const anterior = ant?.tipo === 'ouvido' ? ant.pergunta : undefined
        return { tipo: 'ouvido', pergunta: gerarPerguntaOuvido(modo, 'iniciante', rng, anterior) }
    }
    for (let i = 0; i < total; i++) {
        // Poucas opções (ex.: maior/menor) esgotam as inéditas: aceita a última tentativa
        let p = gerar(lista[i - 1])
        for (let t = 0; t < TENTATIVAS_INEDITA && vistas.has(registroDe(p).item); t++) p = gerar(lista[i - 1])
        vistas.add(registroDe(p).item)
        lista.push(p)
    }
    return lista
}

/** Modo de estatística e chave de revisão da pergunta. */
export function registroDe(p: PerguntaExercicio): { modo: ModoTreino; item: string } {
    if (p.tipo === 'nota') return { modo: 'notas', item: chaveNota(p.pergunta) }
    return { modo: p.pergunta.modo, item: chaveOuvido(p.pergunta) }
}

export const aprovado = (acertos: number): boolean => acertos >= MINIMO_APROVACAO

// #endregion
