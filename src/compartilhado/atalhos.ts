import { onBeforeUnmount, onMounted } from 'vue'

// #region Tabela de atalhos (fonte única para o diálogo de ajuda)

export type AcaoAtalho = 'ajuda' | 'dicionario' | 'licoes' | 'praticar' | 'ritmos' | 'inicio'

export const ATALHOS: readonly { teclas: string; descricao: string; acao: AcaoAtalho }[] = [
    { teclas: '?', descricao: 'Mostrar esta ajuda', acao: 'ajuda' },
    { teclas: 'g d', descricao: 'Ir para o Dicionário', acao: 'dicionario' },
    { teclas: 'g l', descricao: 'Ir para as Lições', acao: 'licoes' },
    { teclas: 'g p', descricao: 'Ir para Praticar', acao: 'praticar' },
    { teclas: 'g r', descricao: 'Ir para Ritmos', acao: 'ritmos' },
    { teclas: 'g i', descricao: 'Ir para o Início', acao: 'inicio' },
]

/** Atalhos locais de telas específicas (só exibidos na ajuda). */
export const ATALHOS_LOCAIS: readonly { teclas: string; descricao: string }[] = [
    { teclas: 'Espaço', descricao: 'Metrônomo, Ritmos e Músicas: tocar / parar' },
    { teclas: 'Esc', descricao: 'Fechar menus e diálogos' },
]

const SEGUNDA_TECLA: Record<string, AcaoAtalho> = {
    d: 'dicionario',
    l: 'licoes',
    p: 'praticar',
    r: 'ritmos',
    i: 'inicio',
}

// #endregion

// #region Lógica pura: quando ignorar e como interpretar a sequência

/** Alvo mínimo do evento (permite testar sem DOM). */
export interface AlvoTecla {
    tagName?: string
    isContentEditable?: boolean
}

/** Não dispara atalhos enquanto o usuário digita em campos editáveis. */
export function deveIgnorar(alvo: AlvoTecla | null): boolean {
    if (!alvo) return false
    const tag = (alvo.tagName ?? '').toUpperCase()
    return alvo.isContentEditable === true || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA'
}

/** Espaço continua sendo do campo de texto, da lista, do link ou do botão em foco (barra e rádio não o usam). */
const DONOS_DO_ESPACO =
    'input:not([type="range"]), textarea, select, a, button:not([role="radio"]), [contenteditable], [role="dialog"]'

/** Espaço livre para tocar/parar a tela atual. */
export function ehEspacoLivre(e: KeyboardEvent): boolean {
    return e.code === 'Space' && !e.repeat && !(e.target as HTMLElement | null)?.closest?.(DONOS_DO_ESPACO)
}

/** Interpreta uma tecla dado se "g" foi pressionado antes; devolve ação e novo estado. */
export function interpretarTecla(aguardandoG: boolean, tecla: string): { acao?: AcaoAtalho; aguardandoG: boolean } {
    if (aguardandoG) {
        const acao = SEGUNDA_TECLA[tecla.toLowerCase()]
        return acao ? { acao, aguardandoG: false } : { aguardandoG: false }
    }
    if (tecla === '?') return { acao: 'ajuda', aguardandoG: false }
    return { aguardandoG: tecla.toLowerCase() === 'g' }
}

// #endregion

// #region Composable: escuta o teclado global

/** Registra os atalhos globais; `g` expira em 1,5 s sem segunda tecla. */
export function usarAtalhos(aoAcionar: (acao: AcaoAtalho) => void) {
    let aguardandoG = false
    let expira: ReturnType<typeof setTimeout> | undefined

    const aoTeclar = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
        if (deveIgnorar(e.target as HTMLElement | null)) return
        const r = interpretarTecla(aguardandoG, e.key)
        aguardandoG = r.aguardandoG
        clearTimeout(expira)
        if (aguardandoG) expira = setTimeout(() => (aguardandoG = false), 1500)
        if (r.acao) {
            e.preventDefault()
            aoAcionar(r.acao)
        }
    }

    onMounted(() => document.addEventListener('keydown', aoTeclar))
    onBeforeUnmount(() => {
        document.removeEventListener('keydown', aoTeclar)
        clearTimeout(expira)
    })
}

// #endregion
