// #region Acesso seguro ao localStorage (bloqueado ou cheio não derruba o app)

/** Devolve o localStorage, ou null se bloqueado (SecurityError) ou ausente. */
function storage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage
    } catch {
        return null
    }
}

/** Lê o texto bruto de uma chave; null se ausente ou indisponível. */
export function lerTexto(chave: string): string | null {
    try {
        return storage()?.getItem(chave) ?? null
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

/** Grava um valor como JSON; devolve se conseguiu. */
export const gravarJson = (chave: string, valor: unknown): boolean => gravarTexto(chave, JSON.stringify(valor))

/** O aparelho consegue guardar dados? (bloqueado, modo privado restrito ou cheio → false) */
export function armazenamentoDisponivel(): boolean {
    const chave = 'roda:teste-armazenamento'
    if (!gravarTexto(chave, '1')) return false
    try {
        storage()?.removeItem(chave)
    } catch {
        /* gravou: segue disponível */
    }
    return true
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
