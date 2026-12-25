// #region Textos: contagem com singular/plural certo ("1 troca", "2 trocas")

/** "N item" ou "N itens" conforme N. */
export const contar = (n: number, um: string, varios: string): string => `${n} ${n === 1 ? um : varios}`

// #endregion

// #region Lateralidade: para canhoto, troca direita ↔ esquerda nos textos de técnica

const TROCA: Record<string, string> = {
    direita: 'esquerda',
    esquerda: 'direita',
    direito: 'esquerdo',
    esquerdo: 'direito',
}

/** Texto com os lados trocados quando o aluno é canhoto. */
export const lateralizar = (texto: string, canhoto: boolean): string =>
    canhoto
        ? texto.replace(/\b(direit[ao]|esquerd[ao])\b/gi, (m) => {
              const t = TROCA[m.toLowerCase()]!
              return m.charAt(0) === m.charAt(0).toUpperCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t
          })
        : texto

// #endregion
