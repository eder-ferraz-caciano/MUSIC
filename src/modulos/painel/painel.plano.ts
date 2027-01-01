import { diasVencidos, type DadosJornada } from '../../compartilhado/jornada/jornada'
import type { DiaTrilha } from '../trilha/trilha.dados'
import type { Musica } from '../musicas/musicas.tipos'
import {
    NOME_INSTRUMENTO,
    notarAcordes,
    rotuloNota,
    type InstrumentoAluno,
    type Notacao,
} from '../../compartilhado/preferencias'
import { formatarAcidentes } from '../../compartilhado/teoria/grafia'
import { RIFFS_GUITARRA, lerNotacao } from '../licoes/guitarra/guitarra.riffs'
import { musicaNoInstrumento } from '../musicas/musicas.instrumento'

// #region Plano do dia: aquecer → aprender → tocar (prática deliberada em sessão curta)

export type TipoBloco = 'aquecer' | 'aprender' | 'tocar'

export interface BlocoPlano {
    tipo: TipoBloco
    titulo: string
    detalhe: string
    minutos: number
    rota: string
    /** Abre a tela já no passo ou no andamento que o cartão promete. */
    query?: Record<string, string>
}

export interface EntradaPlano {
    jornada: Pick<DadosJornada, 'diasConcluidos' | 'diasPulados' | 'acordes' | 'musicas' | 'recordesTroca' | 'afinou'>
    trilha: readonly DiaTrilha[]
    musicas: readonly Musica[]
    /** Itens do treino com revisão espaçada vencida hoje. */
    revisoesHoje: number
    /** Guitarra troca o bloco "tocar" por um riff e ajusta os textos. */
    instrumento?: InstrumentoAluno
    /** Notação dos nomes de acorde (padrão: cifra). */
    notacao?: Notacao
}

const nomeDoAcorde = (e: EntradaPlano, acorde: string) => rotuloNota(formatarAcidentes(acorde), e.notacao ?? 'letras')
const nomeDoPar = (e: EntradaPlano, par: string) =>
    par
        .split('→')
        .map((a) => nomeDoAcorde(e, a))
        .join('→')

/** Par de troca com o pior recorde (onde a prática rende mais). */
export function trocaMaisFraca(recordes: Record<string, number>): { par: string; recorde: number } | null {
    const pares = Object.entries(recordes)
    if (!pares.length) return null
    const [par, recorde] = pares.reduce((pior, atual) => (atual[1] < pior[1] ? atual : pior))
    return { par, recorde }
}

/** Troca medida mais recente na trilha (a do dia mais avançado): aquece no que acabou de aprender. */
export function trocaMaisRecente(
    recordes: Record<string, number>,
    trilha: readonly DiaTrilha[],
): { par: string; recorde: number } | null {
    const pares = Object.entries(recordes)
    if (!pares.length) return null
    const dia = (par: string) => diaDaTroca(trilha, par) ?? 0
    const [par, recorde] = pares.reduce((rec, atual) => (dia(atual[0]) > dia(rec[0]) ? atual : rec))
    return { par, recorde }
}

/** Posição do treino do par "de→para" nos passos do dia; -1 se não é desse dia. */
const passoDaTroca = (d: DiaTrilha, par: string): number =>
    d.passos.findIndex((p) => p.tipo === 'troca' && `${p.de}→${p.para}` === par)

/** Dia da trilha onde o par "de→para" é treinado (para levar o aluno direto a ele). */
const diaDaTroca = (trilha: readonly DiaTrilha[], par: string): number | undefined =>
    trilha.find((d) => passoDaTroca(d, par) >= 0)?.dia

/** Endereço do cronômetro do par: o dia, aberto já no passo da troca. */
const linkDaTroca = (trilha: readonly DiaTrilha[], par: string): Pick<BlocoPlano, 'rota' | 'query'> => {
    const d = trilha.find((x) => passoDaTroca(x, par) >= 0)!
    return { rota: `/trilha/dia/${d.dia}`, query: { passo: String(passoDaTroca(d, par) + 1) } }
}

const artigoNome = (e: EntradaPlano) => {
    const n = NOME_INSTRUMENTO[e.instrumento ?? 'violao']
    return `${n.artigo} ${n.nome}`
}

/** Aquecer: troca mais fraca > revisão vencida > afinar (quem nunca afinou). */
function blocoAquecer(e: EntradaPlano): BlocoPlano {
    const fraca = trocaMaisRecente(e.jornada.recordesTroca, e.trilha)
    const dia = fraca && diaDaTroca(e.trilha, fraca.par)
    if (fraca && dia)
        return {
            tipo: 'aquecer',
            titulo: `Troca ${nomeDoPar(e, fraca.par)}`,
            detalhe: `Seu recorde é ${fraca.recorde}/min. Meta de hoje: ${fraca.recorde + 3}.`,
            minutos: 3,
            ...linkDaTroca(e.trilha, fraca.par),
        }
    // Quem pulou dias pelo diagnóstico mede a troca do último dia pulado, em vez de "afinar"
    const trocaPulada = [...e.trilha]
        .reverse()
        .filter((d) => e.jornada.diasPulados.includes(d.dia))
        .flatMap((d) => d.passos.map((p) => ({ dia: d.dia, p })))
        .find((x) => x.p.tipo === 'troca')
    if (!fraca && trocaPulada && trocaPulada.p.tipo === 'troca')
        return {
            tipo: 'aquecer',
            titulo: `Troca ${nomeDoPar(e, `${trocaPulada.p.de}→${trocaPulada.p.para}`)}`,
            detalhe: 'Você pulou este dia: meça em 1 minuto o seu ponto de partida.',
            minutos: 3,
            ...linkDaTroca(e.trilha, `${trocaPulada.p.de}→${trocaPulada.p.para}`),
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
        titulo: e.jornada.afinou ? 'Afinar antes de tocar' : `Afinar ${artigoNome(e)}`,
        detalhe: `Com ${artigoNome(e)} fora do tom, o ouvido e o microfone se enganam.`,
        minutos: 2,
        rota: '/praticar/afinador',
    }
}

/** Aprender: próximo dia da trilha; trilha completa → lições de acordes. */
function blocoAprender(e: EntradaPlano): BlocoPlano {
    const vencidos = diasVencidos(e.jornada)
    const proximo = e.trilha.find((d) => !vencidos.includes(d.dia))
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
        detalhe: 'Trilha concluída: complete os acordes abertos, a começar pelo Dó.',
        minutos: 8,
        rota: '/licoes/acordes',
    }
}

/** Acordes já ensinados: os que o aluno marcou e os dos dias anteriores ao de hoje (o de hoje ainda não foi aprendido). */
export function acordesEnsinados(e: EntradaPlano): Set<string> {
    const vencidos = diasVencidos(e.jornada)
    const hoje = e.trilha.find((d) => !vencidos.includes(d.dia))?.dia ?? Infinity
    const daTrilha = e.trilha
        .filter((d) => d.dia < hoje)
        .flatMap((d) => d.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : [])))
    return new Set([...e.jornada.acordes, ...daTrilha])
}

/** O palm mute já foi ensinado (passo com a ilustração dele em algum dia até hoje)? */
export function palmMuteEnsinado(e: EntradaPlano): boolean {
    const vencidos = diasVencidos(e.jornada)
    const hoje = e.trilha.find((d) => !vencidos.includes(d.dia))?.dia ?? Infinity
    return e.trilha.some((d) => d.dia < hoje && d.passos.some((p) => p.ilustracao === 'palm-mute'))
}

const BPM_CORDA_SOLTA = 60

/** Sem acorde ensinado ainda: tocar é a corda solta no tempo (o "Seu primeiro som" do Dia 1). */
const blocoCordaSolta = (e: EntradaPlano): BlocoPlano => ({
    tipo: 'tocar',
    titulo: 'Corda solta no tempo',
    detalhe: `Toque a 6ª corda solta d${NOME_INSTRUMENTO[e.instrumento ?? 'violao'].artigo === 'a' ? 'a' : 'o'} ${NOME_INSTRUMENTO[e.instrumento ?? 'violao'].nome}, 4 vezes por compasso, junto com o metrônomo a ${BPM_CORDA_SOLTA} bpm.`,
    minutos: 3,
    rota: '/praticar/metronomo',
    query: { bpm: String(BPM_CORDA_SOLTA) },
})

/** Tocar (guitarra): riff autoral só com power chords já ensinados, girando conforme o avanço. */
function blocoRiff(e: EntradaPlano): BlocoPlano {
    const sabe = acordesEnsinados(e)
    // Golpe abafado só depois do dia que ensina o palm mute
    const abafaOk = palmMuteEnsinado(e)
    const possiveis = RIFFS_GUITARRA.filter((r) =>
        lerNotacao(r.notacao).every((g) => g.acorde === null || (sabe.has(g.acorde) && (abafaOk || !g.abafado))),
    )
    const r = possiveis[diasVencidos(e.jornada).length % (possiveis.length || 1)]
    if (!r) return blocoTocar(e)
    return {
        tipo: 'tocar',
        titulo: `Riff: ${r.titulo}`,
        detalhe: `${notarAcordes(r.dica, e.notacao ?? 'letras')} ${r.bpm} bpm.`,
        minutos: 5,
        rota: '/licoes/guitarra#riffs',
    }
}

/** Tocar: música mais fácil só com acordes já ensinados (no instrumento do aluno); senão, corda solta. */
function blocoTocar(e: EntradaPlano): BlocoPlano {
    const sabe = acordesEnsinados(e)
    const noInstrumento = e.musicas.map((m) => musicaNoInstrumento(m, e.instrumento ?? 'violao'))
    const possiveis = noInstrumento.filter((m) => m.acordes.every((a) => sabe.has(a))).sort((a, b) => a.nivel - b.nivel)
    const escolha = possiveis.find((m) => !e.jornada.musicas.includes(m.id)) ?? possiveis[0]
    if (!escolha) return blocoCordaSolta(e)
    const novaMusica = !e.jornada.musicas.includes(escolha.id)
    return {
        tipo: 'tocar',
        titulo: escolha.titulo,
        detalhe: novaMusica
            ? `Com ${escolha.acordes.map((a) => nomeDoAcorde(e, a)).join(', ')}, começando em 50%.`
            : 'Toque de novo, um pouco mais rápido.',
        minutos: 5,
        rota: `/musicas/${escolha.id}?velocidade=${novaMusica ? 50 : 75}`,
    }
}

/** Os três blocos da sessão de hoje. */
export const planoDoDia = (e: EntradaPlano): BlocoPlano[] => [
    blocoAquecer(e),
    blocoAprender(e),
    e.instrumento === 'guitarra' ? blocoRiff(e) : blocoTocar(e),
]

/** Duração total sugerida (minutos). */
export const minutosDoPlano = (plano: readonly BlocoPlano[]): number => plano.reduce((t, b) => t + b.minutos, 0)

// #endregion
