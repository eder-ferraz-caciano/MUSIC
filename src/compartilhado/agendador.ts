import { getCurrentInstance, onUnmounted } from 'vue'

// #region Agendador cancelável de eventos de reprodução

/** Agenda callbacks com setTimeout e cancela todos de uma vez (evita reproduções empilhadas). */
export interface Agendador {
    agendar: (acao: () => void, atrasoMs: number) => void
    cancelarTudo: () => void
    pendentes: () => number
}

export function criarAgendador(): Agendador {
    let ids: ReturnType<typeof setTimeout>[] = []

    const agendar = (acao: () => void, atrasoMs: number) => {
        const id = setTimeout(() => {
            ids = ids.filter((x) => x !== id)
            acao()
        }, atrasoMs)
        ids.push(id)
    }

    const cancelarTudo = () => {
        ids.forEach(clearTimeout)
        ids = []
    }

    return { agendar, cancelarTudo, pendentes: () => ids.length }
}

/** Versão para componentes: cancela tudo automaticamente ao desmontar. */
export function useAgendador(): Agendador {
    const agendador = criarAgendador()
    if (getCurrentInstance()) onUnmounted(agendador.cancelarTudo)
    return agendador
}

// #endregion
