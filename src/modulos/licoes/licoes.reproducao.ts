import { ref, type Ref } from 'vue'
import { usePedidoSom } from '../../compartilhado/pedido-som'
import { audio } from '../../compartilhado/audio'
import { useAgendador } from '../../compartilhado/agendador'
import type { FretPosition } from '../../compartilhado/teoria'

// #region Reprodução sequencial de notas com destaque no braço

/** Folga para apagar o destaque um pouco antes da próxima nota. */
const FOLGA_DESTAQUE_MS = 20

/**
 * Toca notas uma a uma, destacando a nota atual.
 * Um novo `tocar` cancela a sequência anterior (sem reproduções empilhadas).
 */
export function useSequenciaNotas(intervaloMs: Ref<number>) {
    const agendador = useAgendador()
    const som = usePedidoSom()
    const notaTocando = ref<FretPosition | null>(null)

    const mesmaNota = (n: FretPosition) => notaTocando.value?.string === n.string && notaTocando.value?.fret === n.fret

    const parar = () => {
        som.cancelar()
        agendador.cancelarTudo()
        notaTocando.value = null
        audio.silenciar()
    }

    const tocar = async (notas: readonly FretPosition[]) => {
        if (!(await som.ligar())) return
        parar()
        const passo = intervaloMs.value
        notas.forEach((n, i) => {
            agendador.agendar(() => {
                notaTocando.value = { string: n.string, fret: n.fret }
                audio.tocarNota(audio.notaDaCasa(n.string, n.fret))
                agendador.agendar(() => {
                    if (mesmaNota(n)) notaTocando.value = null
                }, passo - FOLGA_DESTAQUE_MS)
            }, i * passo)
        })
    }

    return { notaTocando, tocar, parar }
}

// #endregion
