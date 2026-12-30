import { computed, onUnmounted } from 'vue'
import { audio, type Timbre } from './audio'

// #region Troca de timbre só nesta tela; ao sair, volta o do aluno

/**
 * O timbre do aluno vale no app inteiro. Uma tela só abre em outro quando o som faz parte da lição
 * (distorção na Guitarra); se o aluno escolher um som, a escolha dele vence.
 */
export function useTimbreDaTela(inicial: Timbre) {
    const dono = Symbol('tela')
    audio.trocarNaTela(dono, inicial)
    onUnmounted(() => audio.desfazerTroca(dono))
    return { timbre: computed(() => audio.timbreAtual.value) }
}

// #endregion
