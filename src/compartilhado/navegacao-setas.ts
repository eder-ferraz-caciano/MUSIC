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
