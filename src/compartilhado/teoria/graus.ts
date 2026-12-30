import { mod12, noteName, type PitchClass } from './notas'
import { parseNota } from './transposicao'

// #region Graus e nomes de nota escritos como a teoria pede (Dó menor tem Mi♭, não Ré♯)

const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const

const TONICAS_MAIORES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const
const TONICAS_MENORES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'] as const

/** Nome usual da tônica: Ré♭ maior, mas Dó♯ menor. */
export const nomeDaTonica = (pc: PitchClass, menor: boolean): string =>
    (menor ? TONICAS_MENORES : TONICAS_MAIORES)[mod12(pc)]!

/** Rótulo do grau de cada intervalo (0–11 semitons). */
const GRAUS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'] as const

/** Grau de um intervalo dentro de uma escala ou acorde: 6 semitons são ♯4 no lídio e ♭5 no diminuto. */
export function grauDoIntervalo(intervalo: number, conjunto: readonly number[]): string {
    const tem = (i: number) => conjunto.includes(i)
    if (intervalo === 3 && tem(3) && tem(4)) return '♯2'
    // Com a 4ª justa na escala (blues), a nota entre 4 e 5 é a ♭5
    if (intervalo === 6 && tem(7) && !tem(5)) return '♯4'
    // Tons inteiros: Dó Ré Mi Fá♯ Sol♯
    if (intervalo === 6 && tem(4) && tem(8) && !tem(5)) return '♯4'
    if (intervalo === 8 && tem(4) && !tem(7)) return '♯5'
    if (intervalo === 9 && tem(6) && !tem(7) && !tem(10)) return '♭♭7'
    return GRAUS[mod12(intervalo)]!
}

/** Nome da nota de um grau: a letra vem do número do grau; o acidente, da distância até ela. */
export function nomeDoGrau(tonica: string, intervalo: number, conjunto: readonly number[]): string {
    const pc = mod12(parseNota(tonica)! + intervalo)
    const numero = Number(grauDoIntervalo(intervalo, conjunto).replace(/\D/g, ''))
    const letra = LETRAS[(LETRAS.indexOf(tonica[0] as (typeof LETRAS)[number]) + numero - 1) % 7]!
    const acidente = mod12(pc - parseNota(letra)! + 6) - 6
    if (acidente === 0) return letra
    // Dobrados (Si♭♭) ficam com o nome simples: mais fácil de achar no braço
    return acidente === 1 ? `${letra}#` : acidente === -1 ? `${letra}b` : noteName(pc)
}

/** A nota do grau pediria acidente dobrado (Mi♭ lócrio: Si♭♭)? */
function pedeDobrado(tonica: string, intervalo: number, conjunto: readonly number[]): boolean {
    const grau = grauDoIntervalo(intervalo, conjunto)
    // A sétima diminuta é dobrada em quase todo tom: não decide a tônica (Si♭°7, não Lá♯°7)
    if (grau === '♭♭7') return false
    const numero = Number(grau.replace(/\D/g, ''))
    const nome = nomeDoGrau(tonica, intervalo, conjunto)
    return (
        (LETRAS.indexOf(nome[0] as (typeof LETRAS)[number]) -
            LETRAS.indexOf(tonica[0] as (typeof LETRAS)[number]) +
            7) %
            7 !==
        numero - 1
    )
}

/** Tônica usual ou, se ela pedir acidente dobrado e a enarmônica não, a enarmônica (Ré♯ lócrio). */
export function tonicaParaNotas(pc: PitchClass, menor: boolean, conjunto: readonly number[]): string {
    const usual = nomeDaTonica(pc, menor)
    const opcoes = [usual, nomeDaTonica(pc, !menor), noteName(pc)]
    return opcoes.find((t) => !conjunto.some((i) => pedeDobrado(t, i, conjunto))) ?? usual
}

/** Nome de qualquer casa do braço na grafia do tom (em Sol menor, Si♭ e não Lá♯). */
export const nomearNoTom =
    (tonica: string, conjunto: readonly number[]) =>
    (pc: PitchClass): string =>
        nomeDoGrau(tonica, mod12(pc - parseNota(tonica)!), conjunto)

// #endregion
