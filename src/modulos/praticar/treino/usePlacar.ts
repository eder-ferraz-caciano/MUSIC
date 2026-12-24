import { ref } from 'vue'
import { useEstatisticasTreino, type ModoTreino } from '../../../compartilhado/treino/estatisticas.estado'

// #region Placar da sessão (contagem local + registro nas estatísticas persistidas)

export function usarPlacar(modo: () => ModoTreino) {
    const estatisticas = useEstatisticasTreino()
    const acertos = ref(0)
    const tentativas = ref(0)
    const sequencia = ref(0)

    /** Conta a resposta (e o item de revisão, se houver); erro zera a sequência. */
    function responder(acerto: boolean, item?: string) {
        tentativas.value++
        if (acerto) acertos.value++
        sequencia.value = acerto ? sequencia.value + 1 : 0
        estatisticas.registrar(modo(), acerto, sequencia.value, item)
    }

    return { acertos, tentativas, sequencia, estatisticas, responder }
}

// #endregion
