// #region Matizes: tokens de cor do tema (nomes da paleta do Tailwind)

export const MATIZES = [
    'zinc',
    'red',
    'orange',
    'amber',
    'yellow',
    'lime',
    'emerald',
    'teal',
    'cyan',
    'sky',
    'blue',
    'indigo',
    'violet',
    'purple',
    'fuchsia',
    'pink',
    'rose',
] as const

export type Matiz = (typeof MATIZES)[number]

/** Paleta de terra do tema "Music": seis tons no lugar do arco-íris do Tailwind. */
export type TomTerra = 'barro' | 'ocre' | 'mata' | 'rio' | 'ameixa' | 'pedra'

/** Cada matiz de dados cai num tom de terra (cores vizinhas no mesmo tom). */
export const TOM_DO_MATIZ: Record<Matiz, TomTerra> = {
    zinc: 'pedra',
    red: 'barro',
    orange: 'barro',
    amber: 'ocre',
    yellow: 'ocre',
    lime: 'mata',
    emerald: 'mata',
    teal: 'rio',
    cyan: 'rio',
    sky: 'rio',
    blue: 'rio',
    indigo: 'ameixa',
    violet: 'ameixa',
    purple: 'ameixa',
    fuchsia: 'ameixa',
    pink: 'barro',
    rose: 'barro',
}

/** Variáveis CSS do matiz, consumidas pelas classes semânticas (--matiz-300 … --matiz-600). */
export const estiloMatiz = (m: Matiz): Record<string, string> => {
    const t = TOM_DO_MATIZ[m]
    return {
        '--matiz-300': `var(--color-${t}-300)`,
        '--matiz-400': `var(--color-${t}-400)`,
        '--matiz-500': `var(--color-${t}-500)`,
        '--matiz-600': `var(--color-${t}-600)`,
    }
}

// #endregion
