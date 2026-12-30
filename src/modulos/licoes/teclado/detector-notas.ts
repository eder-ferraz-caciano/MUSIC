import { mod12 } from '../../../compartilhado/teoria'

// #region Notas tocadas no instrumento, a partir da leitura contínua do microfone

/** Tempo que a mesma nota precisa durar para contar. */
const FIRMEZA_MS = 90
/** Aumento de volume que indica a mesma tecla tocada de novo. */
const SALTO = 1.8

export interface QuadroMicrofone {
    /** Nota ouvida (MIDI), ou null no silêncio. */
    midi: number | null
    nivel: number
    agora: number
}

/** Devolve a nota (0–11) uma vez por toque; null enquanto nada novo começou. */
export function criarDetectorNotas() {
    let candidata: number | null = null
    let desde = 0
    let contada: number | null = null
    let menorNivel = Infinity

    return ({ midi, nivel, agora }: QuadroMicrofone): number | null => {
        if (midi === null) {
            candidata = contada = null
            menorNivel = Infinity
            return null
        }
        const pc = mod12(midi)
        // Mesma tecla de novo: o som vinha caindo e saltou
        if (pc === contada && nivel > menorNivel * SALTO) {
            contada = null
            candidata = null
        }
        menorNivel = contada === null ? nivel : Math.min(menorNivel, nivel)
        if (pc !== candidata) {
            candidata = pc
            desde = agora
        }
        if (pc === contada || agora - desde < FIRMEZA_MS) return null
        contada = pc
        menorNivel = nivel
        return pc
    }
}

// #endregion
