import { alturaDaNota } from './cifras'
import { grauDoIntervalo } from './graus'
import { mod12, type PitchClass } from './notas'

// #region Teclas do piano (MIDI 60 = Dó central)

export const DO_CENTRAL = 60

const PRETAS: readonly PitchClass[] = [1, 3, 6, 8, 10]

export const ehTeclaPreta = (midi: number): boolean => PRETAS.includes(mod12(midi))

/** Primeira tecla branca a partir de `midi`: o desenho começa e termina em branca. */
export const brancaAPartirDe = (midi: number, passo: 1 | -1): number => (ehTeclaPreta(midi) ? midi + passo : midi)

export interface Tecla {
    midi: number
    preta: boolean
    /** Brancas antes dela: posição da branca, ou a divisa onde a preta fica centrada. */
    posicao: number
}

/** Teclas de `de` a `ate`, inclusive, com a posição de cada uma no desenho. */
export function teclasEntre(de: number, ate: number): Tecla[] {
    const teclas: Tecla[] = []
    let brancas = 0
    for (let midi = de; midi <= ate; midi++) {
        const preta = ehTeclaPreta(midi)
        teclas.push({ midi, preta, posicao: brancas })
        if (!preta) brancas++
    }
    return teclas
}

// #endregion

// #region Acordes no teclado: notas, inversões e dedos

export interface TipoAcordeTeclado {
    /** Sufixo da cifra ("" = maior). */
    sufixo: string
    nome: string
    intervalos: readonly number[]
}

export const TIPOS_ACORDE_TECLADO: readonly TipoAcordeTeclado[] = [
    { sufixo: '', nome: 'Maior', intervalos: [0, 4, 7] },
    { sufixo: 'm', nome: 'Menor', intervalos: [0, 3, 7] },
    { sufixo: '7', nome: 'Com sétima', intervalos: [0, 4, 7, 10] },
    { sufixo: 'm7', nome: 'Menor com sétima', intervalos: [0, 3, 7, 10] },
    { sufixo: 'maj7', nome: 'Sétima maior', intervalos: [0, 4, 7, 11] },
    { sufixo: 'sus4', nome: 'Com quarta', intervalos: [0, 5, 7] },
]

/** Notas do acorde a partir de `base`; cada inversão sobe a nota mais grave uma oitava. */
export function acordeNoTeclado(
    raiz: PitchClass,
    intervalos: readonly number[],
    inversao = 0,
    base = DO_CENTRAL,
): number[] {
    const tonica = base + mod12(raiz - base)
    return intervalos.map((i, n) => tonica + i + (n < inversao ? 12 : 0)).sort((a, b) => a - b)
}

/** Quanto a mão anda entre dois acordes (soma dos semitons de cada dedo). */
export const distanciaEntre = (a: readonly number[], b: readonly number[]): number =>
    b.reduce((soma, nota, i) => soma + Math.abs(nota - (a[i] ?? a[a.length - 1]!)), 0)

/** A inversão que exige menos movimento da mão, dentro da região confortável (Fá3 a Sol5). */
export function inversaoMaisProxima(
    raiz: PitchClass,
    intervalos: readonly number[],
    anterior: readonly number[],
): number[] {
    const opcoes = [48, 60].flatMap((base) =>
        intervalos.map((_, inversao) => acordeNoTeclado(raiz, intervalos, inversao, base)),
    )
    return opcoes
        .filter((o) => o[0]! >= 53 && o[o.length - 1]! <= 79)
        .reduce((melhor, o) => (distanciaEntre(anterior, o) < distanciaEntre(anterior, melhor) ? o : melhor))
}

export type Mao = 'direita' | 'esquerda'

/** Dedos usuais do acorde fechado, do grave para o agudo (1 = polegar). */
export function dedosDoAcorde(notas: number, inversao: number, mao: Mao): number[] {
    if (notas === 4) return mao === 'direita' ? [1, 2, 3, 5] : [5, 3, 2, 1]
    if (mao === 'direita') return inversao === 1 ? [1, 2, 5] : [1, 3, 5]
    return inversao === 2 ? [5, 2, 1] : [5, 3, 1]
}

/** Grau de cada nota do acorde ("1", "♭3", "5"…). */
export const grauNoAcorde = (midi: number, raiz: PitchClass, intervalos: readonly number[]): string =>
    grauDoIntervalo(mod12(midi - raiz), intervalos)

// #endregion

// #region Escala maior com o dedilhado tradicional das duas mãos

export const ESCALA_MAIOR: readonly number[] = [0, 2, 4, 5, 7, 9, 11]

/** Tons na ordem cromática, com a grafia usual. */
export const TONS_MAIORES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const
export type TomMaior = (typeof TONS_MAIORES)[number]

/** Dedos de uma oitava subindo, da tônica à tônica. */
export const DEDOS_ESCALA: Record<TomMaior, Record<Mao, string>> = {
    C: { direita: '12312345', esquerda: '54321321' },
    Db: { direita: '23123412', esquerda: '32143213' },
    D: { direita: '12312345', esquerda: '54321321' },
    Eb: { direita: '31234123', esquerda: '32143213' },
    E: { direita: '12312345', esquerda: '54321321' },
    F: { direita: '12341234', esquerda: '54321321' },
    'F#': { direita: '23412312', esquerda: '43213214' },
    G: { direita: '12312345', esquerda: '54321321' },
    Ab: { direita: '34123123', esquerda: '32143213' },
    A: { direita: '12312345', esquerda: '54321321' },
    Bb: { direita: '41231234', esquerda: '32143213' },
    B: { direita: '12312345', esquerda: '43214321' },
}

/** Uma oitava da escala maior subindo, com o dedo de cada nota. */
export function escalaComDedos(tom: TomMaior, mao: Mao): { midi: number; dedo: number }[] {
    const base = mao === 'direita' ? DO_CENTRAL : DO_CENTRAL - 12
    const tonica = base + alturaDaNota(tom)!
    const dedos = DEDOS_ESCALA[tom][mao]
    return [...ESCALA_MAIOR, 12].map((i, n) => ({ midi: tonica + i, dedo: Number(dedos[n]) }))
}

// #endregion
