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

/** Variáveis CSS do matiz, consumidas pelas classes semânticas (--matiz-300 … --matiz-600). */
export const estiloMatiz = (m: Matiz): Record<string, string> => ({
    '--matiz-300': `var(--color-${m}-300)`,
    '--matiz-400': `var(--color-${m}-400)`,
    '--matiz-500': `var(--color-${m}-500)`,
    '--matiz-600': `var(--color-${m}-600)`,
})

// #endregion
