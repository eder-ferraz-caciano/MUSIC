import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { gravarJson, gravarTexto, lerTexto, ouvirChave } from './armazenamento'

// #region Tipos e chaves de persistência

/** Identificadores das lições da trilha. */
export const LICOES = ['intro', 'chords', 'scales', 'guitar'] as const
export type IdLicao = (typeof LICOES)[number]

type MapaProgresso = Partial<Record<IdLicao, boolean>>

const CHAVE_NOME = 'music-site-username'
const CHAVE_PROGRESSO = 'music-site-progress'

/** Tamanho máximo do nome exibido (evita quebrar o layout). */
export const TAMANHO_MAX_NOME = 30

/** Limpa espaços e corta o nome no limite, sem partir emojis/acentos compostos. */
export function normalizarNome(bruto: string): string {
    // Corta no limite; se cortou, volta até o último espaço ou hífen e tira o que sobrar no fim
    const letras = Array.from(bruto.trim())
    let nome = letras.slice(0, TAMANHO_MAX_NOME).join('')
    if (letras.length > TAMANHO_MAX_NOME) {
        const fronteira = Math.max(nome.lastIndexOf(' '), nome.lastIndexOf('-'))
        if (fronteira > 0) nome = nome.slice(0, fronteira)
    }
    return nome.trim().replace(/[\s\-–—.,;:_]+$/u, '')
}

/** Inicial para o círculo do topo: a primeira letra; nome só de emoji usa o primeiro inteiro, sem partir. */
export const inicialDoNome = (nome: string): string =>
    (/[\p{L}\p{N}]/u.exec(nome)?.[0] ?? Array.from(nome)[0] ?? '').toUpperCase()

/** Lê o progresso salvo, tolerando JSON inválido, ausente ou storage bloqueado. */
export function lerProgresso(texto: string | null = lerTexto(CHAVE_PROGRESSO)): MapaProgresso {
    try {
        const bruto: unknown = JSON.parse(texto ?? '{}')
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
    const userName = ref(normalizarNome(lerTexto(CHAVE_NOME) ?? ''))
    const lessonsProgress = ref<MapaProgresso>(lerProgresso())

    // Outra aba concluiu lição ou trocou o nome: une/recarrega (lição concluída nunca volta atrás)
    ouvirChave(CHAVE_PROGRESSO, (novo) => {
        lessonsProgress.value = { ...lessonsProgress.value, ...lerProgresso(novo) }
    })
    ouvirChave(CHAVE_NOME, (novo) => {
        userName.value = normalizarNome(novo ?? '')
    })

    /** Quantidade de lições concluídas. */
    const totalConcluidas = computed(() => LICOES.filter((id) => lessonsProgress.value[id]).length)

    const setUserName = (name: string) => {
        userName.value = normalizarNome(name)
        gravarTexto(CHAVE_NOME, userName.value)
    }

    const markLessonComplete = (lessonId: IdLicao) => {
        // Une com o salvo por outra aba antes de gravar
        lessonsProgress.value = { ...lerProgresso(), ...lessonsProgress.value, [lessonId]: true }
        gravarJson(CHAVE_PROGRESSO, lessonsProgress.value)
    }

    const isLessonComplete = (lessonId: IdLicao) => !!lessonsProgress.value[lessonId]

    return { userName, lessonsProgress, totalConcluidas, setUserName, markLessonComplete, isLessonComplete }
})

// #endregion
