// #region Tipos do módulo Dicionário

/** Abas da tela: acordes, formas no braço, progressões prontas ou a do usuário. */
export type Aba = 'acordes' | 'braco' | 'progressoes' | 'minha'

/** Multiplicador de andamento oferecido ao usuário. */
export interface OpcaoTempo {
    valor: number
    rotulo: string
}

// #endregion
