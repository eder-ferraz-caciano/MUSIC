// #region Marcas do teclado: o que cada tecla mostra
export type TomDaMarca = 'nota' | 'alvo' | 'soando' | 'erro' | 'outra-mao'

export interface MarcaTecla {
    tom: TomDaMarca
    /** Dedo sugerido (1 = polegar). */
    dedo?: number
    /** Texto no lugar do nome da nota (ex.: grau). */
    texto?: string
}

export type MarcasTeclado = Readonly<Record<number, MarcaTecla>>

/** Leitura em voz alta de cada marca. */
export const ROTULO_MARCA: Record<TomDaMarca, string> = {
    nota: 'marcada',
    alvo: 'toque esta',
    soando: 'soando',
    erro: 'não é esta',
    'outra-mao': 'mão esquerda',
}
// #endregion
