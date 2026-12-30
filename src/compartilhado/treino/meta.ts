// #region Texto da meta diária (nunca passa do limite)

export interface ProgressoMeta {
    /** Respostas contadas para exibir: no máximo a meta. */
    feitas: number
    meta: number
    batida: boolean
}

export function progressoMeta(respostas: number, meta: number): ProgressoMeta {
    const alvo = Math.max(1, meta)
    return { feitas: Math.min(Math.max(0, respostas), alvo), meta: alvo, batida: respostas >= alvo }
}

/** "12/20" ou "20/20 ✓ Meta batida" (41 respostas não viram "41/20"). */
export function textoMeta(respostas: number, meta: number): string {
    const p = progressoMeta(respostas, meta)
    return `${p.feitas}/${p.meta}${p.batida ? ' ✓ Meta batida' : ''}`
}

export const UNIDADE_TREINO = 'respostas no treino'
/** Teclado e Vozes: também contam as notas do jogo e as cantadas. */
export const UNIDADE_CURSO = 'notas e respostas'

/** Rótulo do Painel: "Meta diária: 20/20 respostas no treino ✓ batida". */
export function rotuloMetaDiaria(respostas: number, meta: number, unidade = UNIDADE_TREINO): string {
    const p = progressoMeta(respostas, meta)
    return `Meta diária: ${p.feitas}/${p.meta} ${unidade}${p.batida ? ' ✓ batida' : ''}`
}

// #endregion
