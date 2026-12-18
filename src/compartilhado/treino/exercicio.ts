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

/** Gera N perguntas de nível iniciante, sem repetir a anterior. */
export function gerarExercicio(tipo: TipoExercicio, rng: Rng, total = TOTAL_EXERCICIO): PerguntaExercicio[] {
    const lista: PerguntaExercicio[] = []
    for (let i = 0; i < total; i++) {
        const ant = lista[i - 1]
        if (tipo === 'notas')
            lista.push({
                tipo: 'nota',
                pergunta: gerarPerguntaNota('iniciante', rng, ant?.tipo === 'nota' ? ant.pergunta : undefined),
            })
        else {
            const modo = tipo === 'acordes' ? 'maior-menor' : 'intervalos'
            const anterior = ant?.tipo === 'ouvido' ? ant.pergunta : undefined
            lista.push({ tipo: 'ouvido', pergunta: gerarPerguntaOuvido(modo, 'iniciante', rng, anterior) })
        }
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
