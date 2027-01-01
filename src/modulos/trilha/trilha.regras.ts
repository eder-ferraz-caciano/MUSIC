import { midiAt } from '../../compartilhado/teoria'
import { frequenciaParaNota, lerCorda } from '../../compartilhado/afinacao-mic'
import { idPasso, type DiaTrilha, type PassoTrilha } from './trilha.dados'

// #region Passo da música: só conclui depois de tocar inteira

/** Id da música a partir da rota ("/musicas/primeiros-passos" → "primeiros-passos"). */
export const idMusicaDaRota = (rota: string): string => rota.split('?')[0]!.split('/').filter(Boolean).pop() ?? rota

/** O player registra a música tocada inteira; só então o passo pode ser concluído. */
export const musicaConcluivel = (rota: string, musicasTocadas: readonly string[]): boolean =>
    musicasTocadas.includes(idMusicaDaRota(rota))

/** Velocidade sugerida para a primeira vez na música (%). */
export const VELOCIDADE_INICIAL = 50

/** Link da música já na velocidade de iniciante; `dia` traz o aluno de volta à trilha no fim. */
export const linkMusica = (rota: string, dia?: string) => ({
    path: rota,
    query: { velocidade: String(VELOCIDADE_INICIAL), ...(dia ? { dia } : {}) },
})

// #endregion

// #region Treino de troca: limites plausíveis

/**
 * Iniciante faz 10–30 trocas por minuto; quem já tem prática passa de 60.
 * Toque a menos de meio segundo do anterior é clique repetido, não troca (a mão varia: a 75 por
 * minuto, algumas trocas chegam em 0,6 s).
 */
export const INTERVALO_MIN_TROCA_MS = 500

/** Teto plausível por minuto: acima disso, a rodada não vale. */
export const MAX_TROCAS_POR_MINUTO = 80

/** Toques rápidos demais aceitos por rodada (um toque duplo sem querer); acima disso, é clique em série. */
export const TOQUES_RAPIDOS_TOLERADOS = 2

/** Mínimo de trocas para o treino valer como passo concluído. */
export const MIN_TROCAS_PARA_CONCLUIR = 5

/** O toque conta como troca se veio depois do intervalo mínimo. */
export const toqueConta = (agoraMs: number, ultimaMs: number | null): boolean =>
    ultimaMs === null || agoraMs - ultimaMs >= INTERVALO_MIN_TROCA_MS

/** Resultado só vira recorde se estiver dentro do plausível. */
export const resultadoPlausivel = (porMinuto: number): boolean =>
    Number.isFinite(porMinuto) && porMinuto >= 0 && porMinuto <= MAX_TROCAS_POR_MINUTO

/** Rodada vale recorde: ritmo plausível e sem clique em série (vários toques antes do tempo de uma troca). */
export const rodadaValeRecorde = (porMinuto: number, toquesRapidos: number): boolean =>
    resultadoPlausivel(porMinuto) && toquesRapidos <= TOQUES_RAPIDOS_TOLERADOS

export const trocaConcluivel = (trocas: number): boolean => trocas >= MIN_TROCAS_PARA_CONCLUIR

/** O passo conclui com trocas suficientes numa rodada que vale (a que não conta não dá XP). */
export const passoTrocaConcluivel = (trocas: number, vale: boolean): boolean => trocaConcluivel(trocas) && vale

// #endregion

// #region Primeiro som: a 6ª corda solta ouvida pelo microfone

/** Acerto do primeiro som: a nota ouvida é a 6ª corda solta (ou a oitava, que o microfone às vezes pega). */
export function acertouPrimeiroSom(midiOuvido: number): boolean {
    const alvo = midiAt(6, 0)!
    return [alvo, alvo + 12].some((m) => Math.abs(midiOuvido - m) <= 1)
}

/** Desvio (cents) a partir do qual vale avisar que a corda certa está fora do tom. */
const FOLGA_AVISO = 30

/** O que dizer sobre o som ouvido: outra corda, corda certa fora do tom ou nada a corrigir (''). */
export function conselhoPrimeiroSom(frequencia: number): string {
    // A oitava acima também vale como a 6ª corda: volta o som para a altura dela
    const { midi } = frequenciaParaNota(frequencia)
    const f = midi > midiAt(6, 0)! + 10 && acertouPrimeiroSom(midi) ? frequencia / 2 : frequencia
    const { corda, cents } = lerCorda(f)
    if (corda !== 6) return `Parece a ${corda}ª corda. Toque a 6ª, a mais grossa; não precisa mexer nas tarraxas.`
    if (Math.abs(cents) <= FOLGA_AVISO) return ''
    const lado = cents > 0 ? 'alta' : 'baixa'
    return `É a corda certa, mas está ${Math.abs(cents) < 150 ? 'um pouco' : 'bem'} ${lado}: você acerta no afinador, no último passo de hoje.`
}

// #endregion

// #region Ritmo medido

/** Passo de ritmo fecha quando a melhor sessão bate a meta (%). */
export const ritmoConcluivel = (melhor: number | null, meta: number): boolean => melhor !== null && melhor >= meta

// #endregion

// #region XP do dia a partir dos passos salvos (não só desde que a página abriu)

export const xpGanhoNoDia = (d: DiaTrilha, concluidos: readonly string[]): number =>
    d.passos.reduce((t, p, i) => t + (concluidos.includes(idPasso(d.dia, i)) ? p.xp : 0), 0)

// #endregion

// #region Conclusão de passo/dia (usada pela tela; testável sem Vue)

/** Parte da store da jornada que a conclusão usa. */
export interface JornadaConclusao {
    dados: { musicas: readonly string[]; passosConcluidos: readonly string[] }
    concluirPasso: (id: string, xp: number) => number
    concluirDia: (dia: number) => unknown
}

/** Passo pode ser concluído agora? (a música exige ter sido tocada inteira) */
export const passoConcluivel = (p: PassoTrilha, musicasTocadas: readonly string[]): boolean =>
    p.tipo !== 'musica' || musicaConcluivel(p.rota, musicasTocadas)

/** Passo pedido no endereço (`?passo=3`), contado do 1; senão, o primeiro pendente. */
export function passoInicial(feitos: readonly boolean[], pedido: unknown): number {
    const n = typeof pedido === 'string' && /^\d+$/.test(pedido) ? Number(pedido) : 0
    return n >= 1 && n <= feitos.length ? n - 1 : Math.max(0, feitos.indexOf(false))
}

/** Passo que vem depois de concluir o atual: o pendente seguinte, um que ficou para trás ou, na revisão, o próximo. */
export function passoSeguinte(feitos: readonly boolean[], atual: number): number {
    const adiante = feitos.findIndex((f, i) => !f && i > atual)
    if (adiante >= 0) return adiante
    const atras = feitos.indexOf(false)
    return atras >= 0 ? atras : Math.min(atual + 1, feitos.length - 1)
}

export type ResultadoConclusao = 'bloqueado' | 'passo' | 'dia'

/** Conclui o passo `indice` do dia e, se todos estiverem feitos, o dia. */
export function concluirPassoDaTrilha(j: JornadaConclusao, d: DiaTrilha, indice: number): ResultadoConclusao {
    const p = d.passos[indice]
    if (!p || !passoConcluivel(p, j.dados.musicas)) return 'bloqueado'
    // Passos opcionais não seguram o fim do dia
    const fechado = () => d.passos.every((q, i) => q.opcional || j.dados.passosConcluidos.includes(idPasso(d.dia, i)))
    const revendo = fechado()
    j.concluirPasso(idPasso(d.dia, indice), p.xp)
    if (!fechado()) return 'passo'
    // Dia já feito: a revisão vai até o último passo antes de celebrar
    if (revendo && indice < d.passos.length - 1) return 'passo'
    j.concluirDia(d.dia)
    return 'dia'
}

// #endregion
