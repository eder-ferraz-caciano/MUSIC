// #region Acesso seguro ao localStorage (bloqueado ou cheio não derruba o app)

/** Devolve o localStorage, ou null se bloqueado (SecurityError) ou ausente. */
function storage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage
    } catch {
        return null
    }
}

/** Chaves gravadas com o nome anterior do app: lidas enquanto a nova não existir, para o aluno não perder dados. */
const CHAVE_ANTERIOR: Readonly<Record<string, string>> = {
    'music-site-evolucao': 'roda:evolucao',
    'music-site-latencia-ms': 'roda:latencia-ms',
}

/** Lê o texto bruto de uma chave; null se ausente ou indisponível. */
export function lerTexto(chave: string): string | null {
    try {
        const s = storage()
        const anterior = CHAVE_ANTERIOR[chave]
        return s?.getItem(chave) ?? (anterior ? s?.getItem(anterior) : null) ?? null
    } catch {
        return null
    }
}

/** Grava texto; devolve false se bloqueado ou cheio (QuotaExceededError). */
export function gravarTexto(chave: string, valor: string): boolean {
    try {
        const s = storage()
        if (!s) return false
        s.setItem(chave, valor)
        return true
    } catch {
        return false
    }
}

/** Apaga uma chave (e a do nome anterior do app, que voltaria a ser lida); devolve se conseguiu. */
export function apagarChave(chave: string): boolean {
    try {
        const s = storage()
        if (!s) return false
        s.removeItem(chave)
        const anterior = CHAVE_ANTERIOR[chave]
        if (anterior) s.removeItem(anterior)
        return true
    } catch {
        return false
    }
}

/** Grava um valor como JSON; devolve se conseguiu. */
export const gravarJson = (chave: string, valor: unknown): boolean => gravarTexto(chave, JSON.stringify(valor))

/** O aparelho consegue guardar dados? (bloqueado, modo privado restrito ou cheio → false) */
export function armazenamentoDisponivel(): boolean {
    const chave = 'music-site-teste-armazenamento'
    if (!gravarTexto(chave, '1')) return false
    try {
        storage()?.removeItem(chave)
    } catch {
        /* gravou: segue disponível */
    }
    return true
}

/** Rascunhos que vivem só até fechar a aba (sessionStorage), sem lançar se estiver bloqueado. */
export const armazemDaAba = {
    ler(chave: string): string | null {
        try {
            return sessionStorage.getItem(chave)
        } catch {
            return null
        }
    },
    gravar(chave: string, valor: string | null) {
        try {
            if (valor === null) sessionStorage.removeItem(chave)
            else sessionStorage.setItem(chave, valor)
        } catch {
            /* bloqueado: só perde o rascunho */
        }
    },
}

/** Armazém com a forma do Storage que nunca lança: padrão seguro para parâmetros injetáveis. */
export const armazemSeguro: Pick<Storage, 'getItem' | 'setItem'> = {
    getItem: lerTexto,
    setItem: (chave, valor) => void gravarTexto(chave, valor),
}

// #endregion

// #region Sincronia entre abas (evento storage)

/** Chama `aoMudar` quando outra aba grava a chave; devolve a função que para de ouvir. */
export function ouvirChave(chave: string, aoMudar: (novo: string | null) => void): () => void {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return () => {}
    const tratar = (e: StorageEvent) => {
        if (e.key === chave) aoMudar(e.newValue)
    }
    window.addEventListener('storage', tratar)
    return () => window.removeEventListener('storage', tratar)
}

// #endregion
