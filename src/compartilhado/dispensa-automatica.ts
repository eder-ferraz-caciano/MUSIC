import { getCurrentScope, onScopeDispose, ref, watch, type Ref } from 'vue'

// #region Dispensa automática: um aviso some sozinho depois de um tempo, e volta se o motivo mudar
/** Fica `true` após `duracaoMs` com o mesmo motivo; zera a cada motivo novo ('' = sem aviso). */
export const usarDispensaAutomatica = (motivo: () => string, duracaoMs: number): Ref<boolean> => {
    const dispensado = ref(false)
    let relogio: ReturnType<typeof setTimeout> | undefined
    watch(
        motivo,
        (atual) => {
            clearTimeout(relogio)
            dispensado.value = false
            if (atual) relogio = setTimeout(() => (dispensado.value = true), duracaoMs)
        },
        { immediate: true, flush: 'sync' },
    )
    if (getCurrentScope()) onScopeDispose(() => clearTimeout(relogio))
    return dispensado
}
// #endregion
