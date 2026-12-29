import type * as ToneTipos from 'tone'

// #region Carregamento sob demanda do Tone.js (chunk próprio, fora das telas)

let promessa: Promise<typeof ToneTipos> | null = null

/** Importa o Tone.js uma única vez; usado só por audio.ts, banda.ts e metronomo.ts (ver som-central.test.ts). */
export function carregarTone(): Promise<typeof ToneTipos> {
    promessa ??= import('tone')
    return promessa
}

let protegida = false

/** Folga e limitador na saída geral: violão, banda e clique juntos não estouram (chamar após Tone.start). */
export function protegerSaida(Tone: typeof ToneTipos) {
    if (protegida) return
    protegida = true
    Tone.getDestination().chain(new Tone.Gain(0.6), new Tone.Limiter(-3))
}

// Pré-busca em segundo plano: o clique não espera a rede (gesto do iOS preservado)
if (typeof window !== 'undefined') setTimeout(() => void carregarTone(), 1500)

// #endregion
