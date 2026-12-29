import { computed, onUnmounted } from 'vue'
import { audio, type Timbre } from './audio'

// #region Troca de timbre só nesta tela; ao sair, volta o do aluno

/**
 * O timbre do aluno (Ajustes) vale no app inteiro. Uma tela só troca quando o som faz parte da lição
 * (`inicial`: distorção na Guitarra) ou quando o aluno escolhe outro ali (Ritmos).
 */
export function useTimbreDaTela(inicial?: Timbre) {
    const dono = Symbol('tela')
    if (inicial) audio.trocarNaTela(dono, inicial)
    onUnmounted(() => audio.desfazerTroca(dono))
    return {
        timbre: computed(() => audio.timbreAtual.value),
        definirTimbre: (t: Timbre) => audio.trocarNaTela(dono, t),
    }
}

// #endregion
