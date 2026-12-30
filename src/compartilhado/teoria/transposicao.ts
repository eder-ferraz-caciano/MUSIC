import { cifraDeSolfejo } from './grafia'
import { mod12, noteName, type NoteName, type PitchClass } from './notas'

// #region Leitura de nomes de nota (aceita #, b, ♯ e ♭; maiúscula ou minúscula)

const LETRAS: Record<string, PitchClass> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** Classe de altura de um nome de nota isolado ("Bb", "c#", "F♯"); undefined se não for nota. */
export function parseNota(texto: string): PitchClass | undefined {
    const m = /^([A-Ga-g])([#♯b♭]?)$/.exec(texto.trim())
    if (!m) return undefined
    const base = LETRAS[m[1]!.toUpperCase()]!
    const acidente = m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0
    return mod12(base + acidente)
}

/** Interpreta "C E G" ou "c,e,g" como lista de notas (2+); undefined se o texto não for uma lista. */
export function parseListaNotas(texto: string): NoteName[] | undefined {
    const partes = texto.split(/[\s,;-]+/).filter(Boolean)
    if (partes.length < 2) return undefined
    const pcs = partes.map((p) => parseNota(p) ?? parseNota(cifraDeSolfejo(p) ?? ''))
    if (pcs.some((pc) => pc === undefined)) return undefined
    return [...new Set(pcs.map((pc) => noteName(pc!)))]
}

// #endregion

// #region Transposição de nomes de acorde (tônica e baixo "/X"; sufixo preservado)

const RAIZ = /^([A-G])([#♯b♭]?)/

/** Transpõe uma nota no início do texto, mantendo o restante; sem nota, devolve o texto. */
const transporInicio = (texto: string, semitons: number): string => {
    const m = RAIZ.exec(texto)
    if (!m) return texto
    const pc = parseNota(m[0])!
    return noteName(pc + semitons) + texto.slice(m[0].length)
}

/** Transpõe o nome do acorde em semitons (saída com sustenidos): "C#m7" +2 → "D#m7", "C/E" +2 → "D/F#". */
export function transporNomeAcorde(nome: string, semitons: number): string {
    if (mod12(semitons) === 0) return nome
    const [tonica = '', ...baixo] = nome.split('/')
    const partes = [transporInicio(tonica, semitons), ...baixo.map((b) => transporInicio(b, semitons))]
    return partes.join('/')
}

// #endregion
