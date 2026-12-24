import type * as ToneTipos from 'tone'

// #region Carregamento sob demanda do Tone.js (chunk próprio, fora das telas)

let promessa: Promise<typeof ToneTipos> | null = null

/** Importa o Tone.js uma única vez; usado só por audio.ts e metronomo.ts. */
export function carregarTone(): Promise<typeof ToneTipos> {
    promessa ??= import('tone')
    return promessa
}

// Pré-busca em segundo plano: o clique não espera a rede (gesto do iOS preservado)
if (typeof window !== 'undefined') setTimeout(() => void carregarTone(), 1500)

// #endregion
