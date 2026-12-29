import { getCurrentInstance, onUnmounted } from 'vue'
import { audio } from './audio'

// #region Pedido de som que não sobrevive à tela

export interface PedidoSom {
    /** Liga o áudio e espera os samples; false se, enquanto isso, houve outro pedido ou o aluno saiu. */
    ligar: () => Promise<boolean>
    /** Desiste do pedido que ainda espera o carregamento. */
    cancelar: () => void
}

/** Em conexão lenta, só o último toque soa, e sair da tela cala o que soava. */
export function usePedidoSom(): PedidoSom {
    let atual = 0
    const cancelar = () => void atual++
    if (getCurrentInstance())
        onUnmounted(() => {
            cancelar()
            audio.silenciar()
        })
    const ligar = async () => {
        const este = ++atual
        await audio.iniciar()
        return este === atual
    }
    return { ligar, cancelar }
}

// #endregion
