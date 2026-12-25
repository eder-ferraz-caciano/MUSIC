// #region Textos: contagem com singular/plural certo ("1 troca", "2 trocas")

/** "N item" ou "N itens" conforme N. */
export const contar = (n: number, um: string, varios: string): string => `${n} ${n === 1 ? um : varios}`

// #endregion
