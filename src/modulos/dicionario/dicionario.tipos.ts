// #region Tipos do módulo Dicionário

/** Abas da tela: acordes, progressões prontas ou a do usuário. */
export type Aba = 'acordes' | 'progressoes' | 'minha'

/** Multiplicador de andamento oferecido ao usuário. */
export interface OpcaoTempo {
    valor: number
    rotulo: string
}

// #endregion
