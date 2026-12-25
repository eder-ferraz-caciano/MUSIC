import { midiAt, type StringNumber } from '../../../compartilhado/teoria'

// #region Bend: quanto a nota subiu em relação ao alvo (meio tom ou um tom)

/** Margem para considerar o bend afinado no alvo. */
export const TOLERANCIA_BEND_CENTS = 20

export interface ExercicioBend {
    id: string
    corda: StringNumber
    casa: number
    semitons: 1 | 2
    rotulo: string
}

/** Bends clássicos de solo: cordas 3 e 2 na região da pentatônica. */
export const EXERCICIOS_BEND: readonly ExercicioBend[] = [
    { id: 'g7-tom', corda: 3, casa: 7, semitons: 2, rotulo: 'Corda 3, casa 7 · um tom' },
    { id: 'b8-meio', corda: 2, casa: 8, semitons: 1, rotulo: 'Corda 2, casa 8 · meio tom' },
    { id: 'b10-tom', corda: 2, casa: 10, semitons: 2, rotulo: 'Corda 2, casa 10 · um tom' },
]

export type EstadoBend = 'falta' | 'no-alvo' | 'passou'

export interface LeituraBend {
    /** 0 = nota sem bend, 1 = alvo (pode passar de 1). */
    progresso: number
    /** Distância até o alvo, em cents (negativo = falta subir). */
    centsDoAlvo: number
    estado: EstadoBend
}

export const midiBase = (e: ExercicioBend): number => midiAt(e.corda, e.casa)!
export const midiAlvo = (e: ExercicioBend): number => midiBase(e) + e.semitons

/** Lê a frequência medida contra o exercício; null se a nota está longe (outra corda/casa). */
export function lerBend(frequencia: number, e: ExercicioBend, la = 440): LeituraBend | null {
    const midiReal = 69 + 12 * Math.log2(frequencia / la)
    const desdeBase = (midiReal - midiBase(e)) * 100
    if (desdeBase < -50 || desdeBase > e.semitons * 100 + 100) return null
    const centsDoAlvo = Math.round(desdeBase - e.semitons * 100)
    const estado: EstadoBend =
        Math.abs(centsDoAlvo) <= TOLERANCIA_BEND_CENTS ? 'no-alvo' : centsDoAlvo < 0 ? 'falta' : 'passou'
    return { progresso: Math.max(0, desdeBase / (e.semitons * 100)), centsDoAlvo, estado }
}

// #endregion
