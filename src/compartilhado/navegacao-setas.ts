// #region Roving tabindex: qual item recebe o foco ao apertar uma tecla de navegação
/** Índice do próximo item (setas circulam, Home/End vão às pontas); `null` se a tecla não navega. */
export const proximoIndice = (atual: number, tecla: string, total: number): number | null => {
    if (total <= 0) return null
    switch (tecla) {
        case 'ArrowDown':
        case 'ArrowRight':
            return (atual + 1) % total
        case 'ArrowUp':
        case 'ArrowLeft':
            return (atual - 1 + total) % total
        case 'Home':
            return 0
        case 'End':
            return total - 1
        default:
            return null
    }
}
// #endregion

// #region Grupo de rádio ou de abas: no keydown do grupo, escolhe e foca o vizinho
export const navegarGrupoRadio = (e: KeyboardEvent) => {
    const grupo = e.currentTarget as HTMLElement | null
    const radios = Array.from(grupo?.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]') ?? [])
    const atual = radios.indexOf(e.target as HTMLElement)
    if (atual < 0) return
    const destino = proximoIndice(atual, e.key, radios.length)
    if (destino === null) return
    e.preventDefault()
    radios[destino]!.click()
    radios[destino]!.focus()
}
// #endregion
