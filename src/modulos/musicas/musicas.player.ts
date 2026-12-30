import { computed, ref } from 'vue'
import type { CompassoPlano, Musica } from './musicas.tipos'

// #region Funções puras de tempo

export type Velocidade = 50 | 75 | 100
export const VELOCIDADES: readonly Velocidade[] = [50, 75, 100]

/** Lê `?velocidade=50|75|100` da rota; outro valor vira null (abre em 100%). */
export function velocidadeDaQuery(v: unknown): Velocidade | null {
    const n = Number(Array.isArray(v) ? v[0] : v)
    return (VELOCIDADES as readonly number[]).includes(n) ? (n as Velocidade) : null
}

/** Trecho em loop (índices globais de compasso, inclusivos). */
export interface TrechoLoop {
    inicio: number
    fim: number
}

/** Andamento efetivo conforme a velocidade de estudo. */
export const bpmEfetivo = (bpm: number, velocidade: Velocidade): number => Math.round((bpm * velocidade) / 100)

/** Lista todos os compassos da música em ordem, com seção/linha de origem. */
export function planificar(musica: Musica): CompassoPlano[] {
    const plano: CompassoPlano[] = []
    musica.secoes.forEach((s, secao) =>
        s.linhas.forEach((ln, linha) =>
            ln.compassos.forEach((cp) => plano.push({ ...cp, indice: plano.length, secao, linha })),
        ),
    )
    return plano
}

/** Trecho que cobre uma seção inteira. */
export function trechoDaSecao(plano: readonly CompassoPlano[], secao: number): TrechoLoop | null {
    const da = plano.filter((c) => c.secao === secao)
    return da.length ? { inicio: da[0]!.indice, fim: da[da.length - 1]!.indice } : null
}

/** Compasso seguinte, respeitando o loop; null quando a música acaba. */
export function proximoIndice(atual: number, total: number, loop: TrechoLoop | null): number | null {
    if (loop && atual >= loop.fim) return loop.inicio
    return atual + 1 < total ? atual + 1 : null
}

/**
 * Compasso soando após `segundos` desde o play (que inclui 1 compasso de contagem).
 * Retorna -1 durante a contagem e null quando a música terminou.
 */
export function compassoNoInstante(
    segundos: number,
    bpm: number,
    tempos: number,
    total: number,
    inicio = 0,
    loop: TrechoLoop | null = null,
): number | null {
    const tocados = Math.floor((segundos * bpm) / 60 / tempos) - 1
    if (tocados < 0) return -1
    let i: number | null = inicio
    for (let n = 0; n < tocados && i !== null; n++) i = proximoIndice(i, total, loop)
    return i
}

// #endregion

// #region Trecho digitado (1-based) → inteiros dentro da música, com o fim nunca antes do início

export function ajustarTrecho(inicio: unknown, fim: unknown, total: number): [number, number] {
    const limitar = (v: unknown, minimo: number) => {
        const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : minimo
        return Math.min(Math.max(minimo, n), total)
    }
    const a = limitar(inicio, 1)
    return [a, limitar(fim, a)]
}

// #endregion

// #region Regra "tocada inteira": do 1º ao último compasso, sem pulos

/** Uma execução contínua da música (do play até o fim, atravessando pausas). */
export interface Execucao {
    inicio: number
    visitados: ReadonlySet<number>
    /** Vira false ao pular compassos para a frente; repetir um trecho já tocado não atrapalha. */
    valida: boolean
}

export const novaExecucao = (indice: number): Execucao => ({
    inicio: indice,
    visitados: new Set([indice]),
    valida: true,
})

/** Passa de `de` para `para`: avançar de 1 em 1 (ou repetir um trecho) mantém a execução válida. */
export const percorrer = (e: Execucao, de: number, para: number): Execucao =>
    // De volta ao 1º compasso (toque nele ou volta do loop): começa outra execução, do zero
    para === 0
        ? novaExecucao(0)
        : { inicio: e.inicio, visitados: new Set([...e.visitados, para]), valida: e.valida && para <= de + 1 }

/** Conta como música tocada: começou no 0, sem pulos, e passou por todos os compassos. */
export const tocouInteira = (e: Execucao | null, total: number): boolean =>
    !!e && e.valida && e.inicio === 0 && e.visitados.size === total

// #endregion

// #region Estado do player (sem áudio: o composable liga ao metrônomo)

/** Resultado de um tempo do metrônomo: o que a tela/áudio deve fazer. */
export type EventoTempo = 'contagem' | 'tempo' | 'novo-compasso' | 'fim'

export function criarPlayerMusica(musica: Musica) {
    const plano = planificar(musica)
    const tempos = musica.compasso
    const indice = ref(0)
    const tempoNoCompasso = ref(-1)
    const contagem = ref(0)
    const tocando = ref(false)
    const velocidade = ref<Velocidade>(100)
    const loop = ref<TrechoLoop | null>(null)
    /** Beta: só avança quando o reconhecimento chamar avancarCompasso(). */
    const modoMicrofone = ref(false)
    let execucao: Execucao | null = null
    /** Compasso em que a execução parou (para comparar com o de onde retoma). */
    let pausouEm = 0
    /** Resultado da última execução que chegou ao fim. */
    let concluidaInteira = false
    /** Chegou ao último compasso: o próximo "tocar" recomeça. */
    let terminou = false

    const atual = computed(() => plano[indice.value]!)
    const proximo = computed(() => {
        const i = proximoIndice(indice.value, plano.length, loop.value)
        return i === null ? null : plano[i]!
    })
    const bpm = computed(() => bpmEfetivo(musica.bpm, velocidade.value))

    /** Começa (ou retoma) com 1 compasso de contagem. */
    function iniciar() {
        if (terminou) indice.value = loop.value?.inicio ?? 0
        terminou = false
        if (loop.value && (indice.value < loop.value.inicio || indice.value > loop.value.fim))
            indice.value = loop.value.inicio
        // Retomar após pausa continua a mesma execução; senão começa outra
        concluidaInteira = false
        if (!execucao) execucao = novaExecucao(indice.value)
        // Em pausa o aluno pode olhar outros compassos: só vale de onde ele retoma
        else if (indice.value !== pausouEm) execucao = percorrer(execucao, pausouEm, indice.value)
        contagem.value = tempos
        tempoNoCompasso.value = -1
        tocando.value = true
    }

    function pausar() {
        if (tocando.value) pausouEm = indice.value
        tocando.value = false
        contagem.value = 0
        tempoNoCompasso.value = -1
    }

    function voltarAoInicio() {
        pausar()
        indice.value = loop.value?.inicio ?? 0
        terminou = false
        execucao = null
    }

    /** Vai ao próximo compasso; encerra no fim da música. */
    function avancarCompasso(): boolean {
        const i = proximoIndice(indice.value, plano.length, loop.value)
        if (i === null) {
            concluidaInteira = tocouInteira(execucao, plano.length)
            execucao = null
            terminou = true
            pausar()
            return false
        }
        if (execucao) execucao = percorrer(execucao, indice.value, i)
        indice.value = i
        return true
    }

    /** Muda de compasso à mão, tocando ou em pausa: voltar mantém a execução; pular adiante a invalida. */
    function mudarPara(i: number) {
        if (execucao && tocando.value) execucao = percorrer(execucao, indice.value, i)
        indice.value = i
    }

    function irPara(i: number) {
        terminou = false
        mudarPara(Math.min(Math.max(0, i), plano.length - 1))
    }

    /** A execução que acabou de chegar ao fim percorreu a música inteira. */
    const tocadaInteira = () => concluidaInteira

    function definirVelocidade(v: Velocidade) {
        velocidade.value = v
    }

    function definirLoop(trecho: TrechoLoop | null) {
        loop.value = trecho && trecho.inicio <= trecho.fim ? trecho : null
        if (loop.value) mudarPara(loop.value.inicio)
    }

    /** Chamado a cada tempo do metrônomo. */
    function aoTempo(): EventoTempo {
        if (!tocando.value) return 'fim'
        if (contagem.value > 0) {
            contagem.value--
            return 'contagem'
        }
        if (tempoNoCompasso.value < 0) {
            tempoNoCompasso.value = 0
            return 'novo-compasso'
        }
        if (tempoNoCompasso.value + 1 < tempos) {
            tempoNoCompasso.value++
            return 'tempo'
        }
        tempoNoCompasso.value = 0
        if (modoMicrofone.value) return 'novo-compasso'
        return avancarCompasso() ? 'novo-compasso' : 'fim'
    }

    return {
        musica,
        plano,
        indice,
        tempoNoCompasso,
        contagem,
        tocando,
        velocidade,
        loop,
        modoMicrofone,
        atual,
        proximo,
        bpm,
        iniciar,
        pausar,
        voltarAoInicio,
        avancarCompasso,
        irPara,
        definirLoop,
        definirVelocidade,
        aoTempo,
        tocadaInteira,
    }
}

export type PlayerMusica = ReturnType<typeof criarPlayerMusica>

// #endregion
