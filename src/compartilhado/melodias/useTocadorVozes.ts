import { onUnmounted, ref, type Ref } from 'vue'
import { useAgendador } from '../agendador'
import { audio } from '../audio'
import { metronomo } from '../metronomo'
import { usePedidoSom } from '../pedido-som'
import { midiToNote } from '../teoria'
import { duracaoEmTempos, linhaDoTempo } from './linha-do-tempo'
import type { NotaMelodia } from './melodias.tipos'

// #region Toca uma ou mais vozes juntas e diz qual nota soa em cada uma

export interface OpcoesTocador {
    /** Andamento lido a cada nota: mudar vale na hora. */
    bpm: Ref<number>
    /** Volume de 0 a 1 de cada voz, lido a cada nota. */
    volume?: (voz: number) => number
    aoTerminar?: () => void
}

/** Antes da primeira nota: o tom de cada voz e a contagem. */
export interface Entrada {
    cliques: number
    /** Notas dadas uma a uma, na ordem da lista. */
    notas?: readonly { voz: number; midi: number }[]
}

/** O que a entrada faz agora: dá a nota de uma voz ou conta. */
export type MomentoEntrada = { voz: number } | { conta: number }

export function useTocadorVozes({ bpm, volume = () => 1, aoTerminar }: OpcoesTocador) {
    const agendador = useAgendador()
    const som = usePedidoSom()
    const tocando = ref(false)
    /** Índice da nota atual de cada voz; vazio quando parado. */
    const indices = ref<number[]>([])
    const entrada = ref<MomentoEntrada | null>(null)

    const parar = () => {
        som.cancelar()
        agendador.cancelarTudo()
        if (tocando.value) audio.silenciar()
        tocando.value = false
        indices.value = []
        entrada.value = null
    }

    const tocar = async (vozes: readonly (readonly NotaMelodia[])[], antes?: Entrada) => {
        parar()
        tocando.value = true
        if (!(await som.ligar())) return
        if (antes) await metronomo.prepararClique()
        // Parou enquanto o som carregava
        if (!tocando.value) return
        const instantes = linhaDoTempo(vozes)
        const fim = Math.max(0, ...vozes.map(duracaoEmTempos))
        // Cada passo agenda o seguinte pelo relógio, sem somar atraso
        let alvo = performance.now()
        const passo = (i: number) => {
            const instante = instantes[i]
            if (!instante) {
                parar()
                aoTerminar?.()
                return
            }
            const agora = [...indices.value]
            // Cala todas antes de atacar: uma voz pode ir para a nota que a outra acabou de deixar
            for (const { voz } of instante.notas) audio.calarVozAgora(voz)
            for (const { voz, indice, midi } of instante.notas) {
                agora[voz] = indice
                const forca = volume(voz)
                if (midi !== null && forca > 0) audio.pulsarVozAgora(voz, midiToNote(midi), forca)
            }
            indices.value = agora
            alvo += (((instantes[i + 1]?.em ?? fim) - instante.em) * 60_000) / bpm.value
            agendador.agendar(() => passo(i + 1), Math.max(0, alvo - performance.now()))
        }
        // Entrada: a nota de cada voz, um tempo de silêncio e a contagem
        const dadas = antes?.notas ?? []
        const esperar = (fn: () => void) => {
            alvo += 60_000 / bpm.value
            agendador.agendar(fn, Math.max(0, alvo - performance.now()))
        }
        const contar = (n: number) => {
            if (n > antes!.cliques) {
                entrada.value = null
                return passo(0)
            }
            entrada.value = { conta: n }
            metronomo.clicar(n === 1)
            esperar(() => contar(n + 1))
        }
        const darNota = (i: number) => {
            const nota = dadas[i]
            if (!nota) {
                for (const { voz } of dadas) audio.calarVozAgora(voz)
                return dadas.length ? esperar(() => contar(1)) : contar(1)
            }
            entrada.value = { voz: nota.voz }
            audio.pulsarVozAgora(nota.voz, midiToNote(nota.midi), 0.8)
            esperar(() => darNota(i + 1))
        }
        if (antes) darNota(0)
        else passo(0)
    }

    onUnmounted(parar)
    return { tocando, indices, entrada, tocar, parar }
}

// #endregion
