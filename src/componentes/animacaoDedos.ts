import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { DictChord } from '../modulos/dicionario/dados/acordes'
import { ordemDosDedos } from './DiagramaAcorde.dedos'

// #region Relógio da animação "dedos entrando no acorde"

/** Intervalo entre um dedo e o próximo. */
export const MS_ENTRE_DEDOS = 450

const reduzMovimento = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Passo visível da animação: `null` = sem animação (estado final);
 * número = quantos passos já entraram. Reinicia quando `chave` ou o acorde mudam.
 */
export const usarAnimacaoDedos = (
    chord: Ref<DictChord>,
    ativo: Ref<boolean | undefined>,
    chave: Ref<number | string | undefined>,
) => {
    const passos = computed(() => ordemDosDedos(chord.value))
    const passo = ref<number | null>(null)
    let timer: ReturnType<typeof setTimeout> | undefined

    const parar = () => clearTimeout(timer)
    const avancar = () => {
        if (passo.value === null) return
        if (passo.value >= passos.value.length) {
            passo.value = null // terminou: volta aos rótulos normais
            return
        }
        passo.value++
        timer = setTimeout(avancar, MS_ENTRE_DEDOS)
    }
    const iniciar = () => {
        parar()
        // Movimento reduzido: mostra direto o estado final
        if (!ativo.value || reduzMovimento()) return void (passo.value = null)
        passo.value = 0
        timer = setTimeout(avancar, 150)
    }

    watch([chave, chord, ativo], iniciar, { immediate: true })
    onBeforeUnmount(parar)
    return { passos, passo, iniciar }
}

// #endregion
