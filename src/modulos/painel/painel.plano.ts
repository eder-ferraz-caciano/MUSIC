import type { DadosJornada } from '../../compartilhado/jornada/jornada'
import type { DiaTrilha } from '../trilha/trilha.dados'
import type { Musica } from '../musicas/musicas.tipos'

// #region Plano do dia: aquecer → aprender → tocar (prática deliberada em sessão curta)

export type TipoBloco = 'aquecer' | 'aprender' | 'tocar'

export interface BlocoPlano {
    tipo: TipoBloco
    titulo: string
    detalhe: string
    minutos: number
    rota: string
}

export interface EntradaPlano {
    jornada: Pick<DadosJornada, 'diasConcluidos' | 'acordes' | 'musicas' | 'recordesTroca' | 'afinou'>
    trilha: readonly DiaTrilha[]
    musicas: readonly Musica[]
    /** Itens do treino com revisão espaçada vencida hoje. */
    revisoesHoje: number
}

/** Par de troca com o pior recorde (onde a prática rende mais). */
export function trocaMaisFraca(recordes: Record<string, number>): { par: string; recorde: number } | null {
    const pares = Object.entries(recordes)
    if (!pares.length) return null
    const [par, recorde] = pares.reduce((pior, atual) => (atual[1] < pior[1] ? atual : pior))
    return { par, recorde }
}

/** Dia da trilha onde o par "de→para" é treinado (para levar o aluno direto a ele). */
const diaDaTroca = (trilha: readonly DiaTrilha[], par: string): number | undefined =>
    trilha.find((d) => d.passos.some((p) => p.tipo === 'troca' && `${p.de}→${p.para}` === par))?.dia

/** Aquecer: troca mais fraca > revisão vencida > afinar (quem nunca afinou). */
function blocoAquecer(e: EntradaPlano): BlocoPlano {
    const fraca = trocaMaisFraca(e.jornada.recordesTroca)
    const dia = fraca && diaDaTroca(e.trilha, fraca.par)
    if (fraca && dia)
        return {
            tipo: 'aquecer',
            titulo: `Troca ${fraca.par}`,
            detalhe: `Seu recorde é ${fraca.recorde}/min. Meta de hoje: ${fraca.recorde + 3}.`,
            minutos: 3,
            rota: `/trilha/dia/${dia}`,
        }
    if (e.revisoesHoje > 0)
        return {
            tipo: 'aquecer',
            titulo: 'Revisão do treino',
            detalhe: `${e.revisoesHoje} ${e.revisoesHoje === 1 ? 'item voltou' : 'itens voltaram'} para revisar hoje.`,
            minutos: 3,
            rota: '/praticar/treino',
        }
    return {
        tipo: 'aquecer',
        titulo: e.jornada.afinou ? 'Afinar antes de tocar' : 'Afinar o violão',
        detalhe: 'Violão desafinado engana o ouvido e o microfone.',
        minutos: 2,
        rota: '/praticar/afinador',
    }
}

/** Aprender: próximo dia da trilha; trilha completa → lições de acordes. */
function blocoAprender(e: EntradaPlano): BlocoPlano {
    const proximo = e.trilha.find((d) => !e.jornada.diasConcluidos.includes(d.dia))
    if (proximo)
        return {
            tipo: 'aprender',
            titulo: `Dia ${proximo.dia}: ${proximo.titulo}`,
            detalhe: `${proximo.passos.length} passos curtos.`,
            minutos: proximo.minutos,
            rota: `/trilha/dia/${proximo.dia}`,
        }
    return {
        tipo: 'aprender',
        titulo: 'Novos acordes',
        detalhe: 'Trilha concluída: siga para as formas com pestana.',
        minutos: 8,
        rota: '/licoes/acordes',
    }
}

/** Tocar: música mais fácil ainda não tocada, preferindo as que só usam acordes já aprendidos. */
function blocoTocar(e: EntradaPlano): BlocoPlano {
    const naoTocadas = [...e.musicas].filter((m) => !e.jornada.musicas.includes(m.id)).sort((a, b) => a.nivel - b.nivel)
    const sabe = (m: Musica) => m.acordes.every((a) => e.jornada.acordes.includes(a))
    const escolha = naoTocadas.find(sabe) ?? naoTocadas[0] ?? e.musicas[0]
    if (!escolha) return { tipo: 'tocar', titulo: 'Repertório', detalhe: '', minutos: 5, rota: '/musicas' }
    const novaMusica = !e.jornada.musicas.includes(escolha.id)
    return {
        tipo: 'tocar',
        titulo: escolha.titulo,
        detalhe: novaMusica
            ? `Com ${escolha.acordes.join(', ')}, começando em 50%.`
            : 'Toque de novo, um pouco mais rápido.',
        minutos: 5,
        rota: `/musicas/${escolha.id}?velocidade=${novaMusica ? 50 : 75}`,
    }
}

/** Os três blocos da sessão de hoje. */
export const planoDoDia = (e: EntradaPlano): BlocoPlano[] => [blocoAquecer(e), blocoAprender(e), blocoTocar(e)]

/** Duração total sugerida (minutos). */
export const minutosDoPlano = (plano: readonly BlocoPlano[]): number => plano.reduce((t, b) => t + b.minutos, 0)

// #endregion
