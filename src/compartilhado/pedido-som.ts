import { getCurrentInstance, onUnmounted } from 'vue'
import { audio } from './audio'

// #region Pedido de som que não sobrevive à tela

export interface PedidoSom {
    /** Liga o áudio e espera os samples; false se, enquanto isso, houve outro pedido ou o aluno saiu. */
    ligar: () => Promise<boolean>
    /** Desiste do pedido que ainda espera o carregamento. */
    cancelar: () => void
}

/** Em conexão lenta, só o último toque soa, e nada soa depois de sair da tela. */
export function usePedidoSom(): PedidoSom {
    let atual = 0
    const cancelar = () => void atual++
    if (getCurrentInstance()) onUnmounted(cancelar)
    const ligar = async () => {
        const este = ++atual
        await audio.iniciar()
        return este === atual
    }
    return { ligar, cancelar }
}

// #endregion
