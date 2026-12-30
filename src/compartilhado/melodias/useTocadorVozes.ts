import { onUnmounted, ref, type Ref } from 'vue'
import { useAgendador } from '../agendador'
import { audio } from '../audio'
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

export function useTocadorVozes({ bpm, volume = () => 1, aoTerminar }: OpcoesTocador) {
    const agendador = useAgendador()
    const som = usePedidoSom()
    const tocando = ref(false)
    /** Índice da nota atual de cada voz; vazio quando parado. */
    const indices = ref<number[]>([])

    const parar = () => {
        som.cancelar()
        agendador.cancelarTudo()
        if (tocando.value) audio.silenciar()
        tocando.value = false
        indices.value = []
    }

    const tocar = async (vozes: readonly (readonly NotaMelodia[])[]) => {
        parar()
        tocando.value = true
        if (!(await som.ligar())) return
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
        passo(0)
    }

    onUnmounted(parar)
    return { tocando, indices, tocar, parar }
}

// #endregion
