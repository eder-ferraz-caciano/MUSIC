import { espectroMagnitude, janelaHann } from '../../../src/compartilhado/reconhecimento'

// #region Sinais sintéticos de violão para os testes

export const TAXA = 44100
export const N = 16384

/** Frequência de uma nota científica ("G2", "C#3"). */
const NOMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export const hz = (nota: string): number => {
    const m = /^([A-G])(#?)(\d)$/.exec(nota)!
    const midi = 12 * (Number(m[3]) + 1) + NOMES[m[1]!]! + (m[2] ? 1 : 0)
    return 440 * Math.pow(2, (midi - 69) / 12)
}

/** Ruído determinístico (LCG) em [-1, 1]. */
const gerador = (semente: number) => () => {
    semente = (semente * 1664525 + 1013904223) % 4294967296
    return semente / 2147483648 - 1
}

/** Soma de cordas com fundamental + 2º a 5º harmônicos (amplitude 1/n) e ruído. */
export function sinalAcorde(notas: string[], ruido = 0.05, semente = 7): Float32Array {
    const aleatorio = gerador(semente)
    const s = new Float32Array(N)
    const fases = notas.map(() => aleatorio() * Math.PI)
    for (let i = 0; i < N; i++) {
        let v = 0
        notas.forEach((n, j) => {
            const f = hz(n)
            for (let h = 1; h <= 5; h++) v += Math.sin(2 * Math.PI * f * h * (i / TAXA) + fases[j]! * h) / h
        })
        s[i] = v / Math.max(1, notas.length) + ruido * aleatorio()
    }
    return s
}

export const espectro = (sinal: Float32Array) => espectroMagnitude(janelaHann(sinal))

/** Vozes reais dos acordes abertos (6ª → 1ª corda). */
export const VOZES: Record<string, string[]> = {
    G: ['G2', 'B2', 'D3', 'G3', 'B3', 'G4'],
    C: ['C3', 'E3', 'G3', 'C4', 'E4'],
    Em: ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'],
    Am: ['A2', 'E3', 'A3', 'C4', 'E4'],
    D: ['D3', 'A3', 'D4', 'F#4'],
    E: ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
    A: ['A2', 'E3', 'A3', 'C#4', 'E4'],
    Dm: ['D3', 'A3', 'D4', 'F4'],
}

// #endregion
