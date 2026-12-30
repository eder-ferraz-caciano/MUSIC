import { fretOf, midiAt, pitchClassAt, type StringNumber } from '../afinacao'
import { mod12 } from '../notas'
import { aberturaMaxima } from './validar'
import { digitar, type Casas } from './digitar'
import {
    QUALIDADE_POR_ID,
    type AlcanceBraco,
    type CordaForma,
    type FamiliaForma,
    type FormaAcorde,
    type IdQualidade,
    type Inversao,
    type LetraCaged,
    type PedidoForma,
} from './formas.tipos'

// #region Moldes: forma aberta (6ª → 1ª corda), deslocada pelo braço com a pestana

/** Tônica da forma aberta de cada letra do CAGED. */
export const RAIZ_DA_LETRA: Record<LetraCaged, number> = { C: 0, A: 9, G: 7, E: 4, D: 2 }

interface Molde {
    letra: LetraCaged
    casas: Casas
    /** Versão com cordas soltas, quando a deslocada muda alguma corda. */
    aberta?: Casas
}

const X = null
/** As 5 formas do CAGED. A de Sol deslocada fica sem a 1ª corda: com pestana, o mínimo não chega lá. */
const CAGED: Partial<Record<IdQualidade, readonly Molde[]>> = {
    maior: [
        { letra: 'C', casas: [X, 3, 2, 0, 1, 0] },
        { letra: 'A', casas: [X, 0, 2, 2, 2, 0] },
        { letra: 'G', casas: [3, 2, 0, 0, 0, X], aberta: [3, 2, 0, 0, 0, 3] },
        { letra: 'E', casas: [0, 2, 2, 1, 0, 0] },
        { letra: 'D', casas: [X, X, 0, 2, 3, 2] },
    ],
    menor: [
        { letra: 'C', casas: [X, 3, 1, 0, 1, X] },
        { letra: 'A', casas: [X, 0, 2, 2, 1, 0] },
        { letra: 'G', casas: [3, 1, 0, 0, X, X], aberta: [3, 1, 0, 0, 3, 3] },
        { letra: 'E', casas: [0, 2, 2, 0, 0, 0] },
        { letra: 'D', casas: [X, X, 0, 2, 3, 1] },
    ],
}

/** Sétimas com pestana, nos desenhos de Mi e de Lá. */
const PESTANAS: Partial<Record<IdQualidade, readonly Molde[]>> = {
    '7': [
        { letra: 'E', casas: [0, 2, 0, 1, 0, 0] },
        { letra: 'A', casas: [X, 0, 2, 0, 2, 0] },
    ],
    '7M': [
        { letra: 'E', casas: [0, 2, 1, 1, 0, 0] },
        { letra: 'A', casas: [X, 0, 2, 1, 2, 0] },
    ],
    m7: [
        { letra: 'E', casas: [0, 2, 0, 0, 0, 0] },
        { letra: 'A', casas: [X, 0, 2, 0, 1, 0] },
    ],
}

// #endregion

// #region Montagem: casas → forma com notas, dedos e pestana

function montar(
    p: PedidoForma,
    casas: Casas,
    dados: { familia: FamiliaForma; letra?: LetraCaged },
): FormaAcorde | undefined {
    const mao = digitar(casas)
    if (!mao) return undefined
    const cordas: CordaForma[] = casas.flatMap((casa, i) => {
        if (casa === null) return []
        const corda = (6 - i) as StringNumber
        return [{ corda, casa, dedo: mao.dedos[i], intervalo: mod12(pitchClassAt(corda, casa) - p.raiz) }]
    })
    const presas = cordas.map((c) => c.casa).filter((c) => c > 0)
    const inversao = QUALIDADE_POR_ID[p.qualidade].intervalos.indexOf(cordas[0]!.intervalo) as Inversao
    return {
        ...dados,
        id: `${dados.familia}-${casas.map((c) => c ?? 'x').join('.')}`,
        inversao,
        cordas,
        pestana: mao.pestana,
        menorCasa: presas.length ? Math.min(...presas) : 0,
        maiorCasa: Math.max(0, ...presas),
    }
}

function deMoldes(p: PedidoForma, moldes: readonly Molde[], familia: FamiliaForma): FormaAcorde[] {
    return moldes.flatMap((m) => {
        const n = mod12(p.raiz - RAIZ_DA_LETRA[m.letra])
        return [n, n + 12].flatMap((casa) => {
            const casas = casa === 0 && m.aberta ? m.aberta : m.casas.map((c) => (c === null ? null : c + casa))
            return montar(p, casas, { familia, letra: m.letra }) ?? []
        })
    })
}

// #endregion

// #region CAGED completo: as cinco formas de um acorde, uma nota por corda

/** Sétimas nas formas de C, G e D (as de A e E são as pestanas). */
const SETIMAS_CGD: Partial<Record<IdQualidade, readonly Molde[]>> = {
    '7': [
        { letra: 'C', casas: [X, 3, 2, 3, 1, X], aberta: [X, 3, 2, 3, 1, 0] },
        { letra: 'G', casas: [3, 2, 0, 0, 0, 1] },
        { letra: 'D', casas: [X, X, 0, 2, 1, 2] },
    ],
    '7M': [
        { letra: 'C', casas: [X, 3, 2, 0, 0, 0] },
        { letra: 'G', casas: [3, 2, 0, 0, 0, 2] },
        { letra: 'D', casas: [X, X, 0, 2, 2, 2] },
    ],
    m7: [
        { letra: 'C', casas: [X, 3, 1, 3, 1, X] },
        { letra: 'G', casas: [3, 1, 0, 0, X, 1] },
        { letra: 'D', casas: [X, X, 0, 2, 1, 1] },
    ],
}

/** Cada letra na posição mais baixa, com a casa a que a forma aberta foi levada (0 = aberta). */
export function formasCaged(p: PedidoForma): (FormaAcorde & { letra: LetraCaged; casa: number })[] {
    const moldes = CAGED[p.qualidade] ?? [...(PESTANAS[p.qualidade] ?? []), ...(SETIMAS_CGD[p.qualidade] ?? [])]
    return moldes
        .flatMap((m) => {
            const forma = deMoldes(p, [m], 'caged')[0]
            return forma ? [{ ...forma, letra: m.letra, casa: mod12(p.raiz - RAIZ_DA_LETRA[m.letra]) }] : []
        })
        .sort((a, b) => a.casa - b.casa)
}

// #endregion

// #region Voicings: a mesma pilha de notas em cada inversão e grupo de cordas

/** Casas de uma pilha de notas (da grave à aguda, em semitons sobre a tônica) nas cordas pedidas. */
function casasDaPilha(raiz: number, pilha: readonly number[], cordas: readonly StringNumber[]): Casas[] {
    const grave = cordas[0]!
    const casaGrave = fretOf(grave, mod12(raiz + pilha[0]!))
    return [casaGrave, casaGrave + 12].flatMap((inicio) => {
        const midi = midiAt(grave, inicio)!
        const casas: (number | null)[] = [X, X, X, X, X, X]
        cordas.forEach((s, i) => (casas[6 - s] = midi + pilha[i]! - pilha[0]! - midiAt(s, 0)!))
        return casas.some((c) => c !== null && c < 0) ? [] : [casas]
    })
}

/** Pilha fechada a partir da inversão `i`: notas em ordem, sem saltos. */
const pilhaFechada = (intervalos: readonly number[], i: number): number[] =>
    intervalos.map((_, k) => intervalos[(i + k) % intervalos.length]! + (i + k >= intervalos.length ? 12 : 0))

/** Drop N: a N-ésima nota de cima para baixo desce uma oitava. */
const drop = (fechada: readonly number[], n: number): number[] =>
    fechada.map((x, k) => (k === fechada.length - n ? x - 12 : x)).sort((a, b) => a - b)

const GRUPOS = {
    triade: [
        [3, 2, 1],
        [4, 3, 2],
        [5, 4, 3],
    ],
    drop2: [
        [4, 3, 2, 1],
        [5, 4, 3, 2],
        [6, 5, 4, 3],
    ],
    drop3: [
        [5, 3, 2, 1],
        [6, 4, 3, 2],
    ],
} as const satisfies Record<string, readonly (readonly StringNumber[])[]>

function voicings(p: PedidoForma, familia: 'triade' | 'drop2' | 'drop3'): FormaAcorde[] {
    const { intervalos } = QUALIDADE_POR_ID[p.qualidade]
    return GRUPOS[familia].flatMap((cordas) =>
        intervalos.flatMap((_, i) => {
            const fechada = pilhaFechada(intervalos, i)
            const pilha = familia === 'triade' ? fechada : drop(fechada, familia === 'drop2' ? 2 : 3)
            return casasDaPilha(p.raiz, pilha, cordas).flatMap((casas) => montar(p, casas, { familia }) ?? [])
        }),
    )
}

// #endregion

// #region Todas as formas de um acorde, da pestana para o corpo

/** Cabe no instrumento e na mão? A abertura máxima cresce depois da 5ª casa. */
function cabe(f: FormaAcorde, alcance: AlcanceBraco): boolean {
    const abertura = f.maiorCasa - f.menorCasa + 1
    return f.maiorCasa <= alcance.casaMaxima && abertura <= aberturaMaxima(f.menorCasa)
}

export function formasDoAcorde(p: PedidoForma, alcance: AlcanceBraco): FormaAcorde[] {
    const quatroNotas = QUALIDADE_POR_ID[p.qualidade].intervalos.length === 4
    const todas = [
        ...deMoldes(p, CAGED[p.qualidade] ?? [], 'caged'),
        ...deMoldes(p, PESTANAS[p.qualidade] ?? [], 'pestana'),
        ...(quatroNotas ? [...voicings(p, 'drop2'), ...voicings(p, 'drop3')] : voicings(p, 'triade')),
    ]
    const vistas = new Set<string>()
    /** Mesmo desenho uma oitava acima: só entra no instrumento que alcança. */
    const desenhos = new Set<string>()
    return todas
        .filter((f) => cabe(f, alcance))
        .sort((a, b) => a.menorCasa - b.menorCasa || a.maiorCasa - b.maiorCasa)
        .filter((f) => {
            const casas = f.cordas.map((c) => `${c.corda}:${c.casa}`).join()
            const desenho = `${f.familia}${f.letra ?? ''}${f.cordas.map((c) => `${c.corda}:${c.casa % 12}`).join()}`
            const repetida = vistas.has(casas) || (!alcance.repeteOitava && desenhos.has(desenho))
            vistas.add(casas)
            desenhos.add(desenho)
            return !repetida
        })
}

// #endregion
