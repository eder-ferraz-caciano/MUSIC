// #region Padrão da banda de apoio (bateria e baixo) por colcheia — puro, sem áudio

export interface GolpeBanda {
    bumbo: boolean
    caixa: boolean
    chimbal: boolean
    /** Baixo toca a nota mais grave do acorde, uma oitava abaixo. */
    baixo: boolean
}

/**
 * Pop/rock básico: 4/4 = bumbo no 1 e 3, caixa no 2 e 4; 3/4 (valsa) = bumbo no 1, caixa no 2 e 3.
 * Chimbal em todas as colcheias; baixo acompanha o bumbo.
 */
export function padraoBanda(golpe: number, tempos: number): GolpeBanda {
    const tempo = golpe % 2 === 0 ? golpe / 2 : -1
    const bumbo = tempo === 0 || (tempos === 4 && tempo === 2)
    const caixa = tempos === 3 ? tempo === 1 || tempo === 2 : tempo === 1 || tempo === 3
    return { bumbo, caixa, chimbal: true, baixo: bumbo }
}

// #endregion
