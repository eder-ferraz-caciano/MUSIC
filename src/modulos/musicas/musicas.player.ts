import { computed, ref } from 'vue'
import type { CompassoPlano, Musica } from './musicas.tipos'

// #region Funções puras de tempo

export type Velocidade = 50 | 75 | 100
export const VELOCIDADES: readonly Velocidade[] = [50, 75, 100]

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

    const atual = computed(() => plano[indice.value]!)
    const proximo = computed(() => {
        const i = proximoIndice(indice.value, plano.length, loop.value)
        return i === null ? null : plano[i]!
    })
    const bpm = computed(() => bpmEfetivo(musica.bpm, velocidade.value))

    /** Começa (ou retoma) com 1 compasso de contagem. */
    function iniciar() {
        if (loop.value && (indice.value < loop.value.inicio || indice.value > loop.value.fim))
            indice.value = loop.value.inicio
        contagem.value = tempos
        tempoNoCompasso.value = -1
        tocando.value = true
    }

    function pausar() {
        tocando.value = false
        contagem.value = 0
        tempoNoCompasso.value = -1
    }

    function voltarAoInicio() {
        pausar()
        indice.value = loop.value?.inicio ?? 0
    }

    /** Vai ao próximo compasso; encerra no fim da música. */
    function avancarCompasso(): boolean {
        const i = proximoIndice(indice.value, plano.length, loop.value)
        if (i === null) {
            pausar()
            return false
        }
        indice.value = i
        return true
    }

    function irPara(i: number) {
        indice.value = Math.min(Math.max(0, i), plano.length - 1)
    }

    function definirVelocidade(v: Velocidade) {
        velocidade.value = v
    }

    function definirLoop(trecho: TrechoLoop | null) {
        loop.value = trecho && trecho.inicio <= trecho.fim ? trecho : null
        if (loop.value) indice.value = loop.value.inicio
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
    }
}

export type PlayerMusica = ReturnType<typeof criarPlayerMusica>

// #endregion
