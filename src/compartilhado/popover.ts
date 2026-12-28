import { onBeforeUnmount, onMounted, useTemplateRef, watch, type Ref } from 'vue'

// #region Popover: Esc e clique fora fecham; o foco volta a quem abriu (ou ao gatilho)
/** Usa os template refs `raiz` (o popover inteiro) e `gatilho` (o botão que abre). */
export const usarPopover = (aberto: Ref<boolean>) => {
    const raiz = useTemplateRef<HTMLElement>('raiz')
    const gatilho = useTemplateRef<HTMLButtonElement>('gatilho')
    let origem: HTMLElement | null = null
    watch(aberto, (a) => {
        if (a) origem = document.activeElement instanceof HTMLElement ? document.activeElement : null
    })
    const aoClicarFora = (e: PointerEvent) => {
        if (aberto.value && raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
    }
    // preventDefault avisa ouvintes da window (ex.: painel do acorde) que o Esc já foi usado
    const aoTeclar = (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || !aberto.value) return
        e.preventDefault()
        aberto.value = false
        ;(origem?.isConnected ? origem : gatilho.value)?.focus()
    }
    onMounted(() => {
        document.addEventListener('pointerdown', aoClicarFora)
        document.addEventListener('keydown', aoTeclar)
    })
    onBeforeUnmount(() => {
        document.removeEventListener('pointerdown', aoClicarFora)
        document.removeEventListener('keydown', aoTeclar)
    })
}
// #endregion
