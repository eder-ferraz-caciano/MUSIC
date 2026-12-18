import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// #region Tipos e chaves de persistência

/** Identificadores das lições da trilha. */
export const LICOES = ['intro', 'chords', 'scales'] as const
export type IdLicao = (typeof LICOES)[number]

type MapaProgresso = Partial<Record<IdLicao, boolean>>

const CHAVE_NOME = 'music-site-username'
const CHAVE_PROGRESSO = 'music-site-progress'

/** Tamanho máximo do nome exibido (evita quebrar o layout). */
export const TAMANHO_MAX_NOME = 30

/** Limpa espaços e corta o nome no limite, sem partir emojis/acentos compostos. */
export function normalizarNome(bruto: string): string {
    return Array.from(bruto.trim()).slice(0, TAMANHO_MAX_NOME).join('').trim()
}

/** Lê o progresso salvo, tolerando JSON inválido ou ausente. */
function lerProgresso(): MapaProgresso {
    try {
        const bruto: unknown = JSON.parse(localStorage.getItem(CHAVE_PROGRESSO) ?? '{}')
        if (!bruto || typeof bruto !== 'object') return {}
        const salvo = bruto as Record<string, unknown>
        return Object.fromEntries(LICOES.filter((id) => salvo[id] === true).map((id) => [id, true]))
    } catch {
        return {}
    }
}

// #endregion

// #region Store de progresso do usuário (nome + lições concluídas, salvo no navegador)

export const useProgressStore = defineStore('progress', () => {
    const userName = ref(normalizarNome(localStorage.getItem(CHAVE_NOME) ?? ''))
    const lessonsProgress = ref<MapaProgresso>(lerProgresso())

    /** Quantidade de lições concluídas. */
    const totalConcluidas = computed(() => LICOES.filter((id) => lessonsProgress.value[id]).length)

    const setUserName = (name: string) => {
        userName.value = normalizarNome(name)
        localStorage.setItem(CHAVE_NOME, userName.value)
    }

    const markLessonComplete = (lessonId: IdLicao) => {
        lessonsProgress.value[lessonId] = true
        localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(lessonsProgress.value))
    }

    const isLessonComplete = (lessonId: IdLicao) => !!lessonsProgress.value[lessonId]

    return { userName, lessonsProgress, totalConcluidas, setUserName, markLessonComplete, isLessonComplete }
})

// #endregion
