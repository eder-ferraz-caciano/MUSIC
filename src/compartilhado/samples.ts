import { NOTAS_LOCAIS } from './samples.notas'

// #region Samples locais (public/samples): qual pasta cada timbre usa e em que ordem baixar

/** Pastas servidas pelo próprio site (ver public/samples/LICENSE-SAMPLES.txt). */
export type PastaSamples = keyof typeof NOTAS_LOCAIS

export const NOTAS_POR_PASTA: Record<PastaSamples, readonly string[]> = NOTAS_LOCAIS

/** Formato do arquivo: Opus (.webm) onde o navegador toca; senão AAC (.m4a), que todos tocam. */
export type ExtensaoSample = 'webm' | 'm4a'

/** Escolhe a extensão a partir do `canPlayType` do navegador ('' = não toca). */
export const extensaoSuportada = (podeTocar: (mime: string) => string): ExtensaoSample =>
    podeTocar('audio/webm; codecs="opus"') ? 'webm' : 'm4a'

/** Nota no nome do arquivo ("Cs4") → nome do Tone.js ("C#4"). */
export const notaDoArquivo = (arquivo: string): string => arquivo.replace('s', '#')

/** Número MIDI de uma nota do Tone ("C#4" → 61). */
export function midiDaNota(nota: string): number {
    const m = /^([A-G])(#?)(-?\d)$/.exec(nota)
    if (!m) return NaN
    const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
    return 12 * (Number(m[3]) + 1) + base[m[1]!]! + (m[2] ? 1 : 0)
}

/** Região do braço mais usada (C3–C5): baixa primeiro, para o primeiro toque soar logo. */
const CENTRO = { de: 48, ate: 72 }

/**
 * Mapas de URLs em duas levas: primeiro o centro, depois o resto.
 * Chave = nota do Tone; valor = arquivo relativo à pasta.
 */
export function levasDeCarregamento(
    pasta: PastaSamples,
    ext: ExtensaoSample,
): { centro: Record<string, string>; resto: Record<string, string> } {
    const centro: Record<string, string> = {}
    const resto: Record<string, string> = {}
    for (const arquivo of NOTAS_POR_PASTA[pasta]) {
        const nota = notaDoArquivo(arquivo)
        const midi = midiDaNota(nota)
        const alvo = midi >= CENTRO.de && midi <= CENTRO.ate ? centro : resto
        alvo[nota] = `${arquivo}.${ext}`
    }
    return { centro, resto }
}

// #endregion
