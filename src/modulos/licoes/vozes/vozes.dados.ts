import type { NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'
import { DADOS_NAIPE, type Naipe } from '../../../compartilhado/teoria'
import type { DadosPeca, PecaCoral, QuatroVozes } from './coral.tipos'
import { HINOS } from './hinos.dados'

// #region Respiração guiada

export const NIVEIS_RESPIRACAO = [
    { id: 'leve', rotulo: 'Leve', solte: 8 },
    { id: 'medio', rotulo: 'Médio', solte: 12 },
    { id: 'longo', rotulo: 'Longo', solte: 18 },
] as const
export const INSPIRE_S = 4
export const VOLTAS_RESPIRACAO = 4

export interface FaseRespiracao {
    fase: 'inspire' | 'solte'
    /** Segundos que faltam na fase. */
    resta: number
    volta: number
}

/** Em que fase está a respiração depois de `s` segundos; null no fim. */
export function faseDaRespiracao(s: number, solte: number, voltas = VOLTAS_RESPIRACAO): FaseRespiracao | null {
    const ciclo = INSPIRE_S + solte
    const volta = Math.floor(s / ciclo)
    if (volta >= voltas) return null
    const t = s - volta * ciclo
    return t < INSPIRE_S
        ? { fase: 'inspire', resta: Math.ceil(INSPIRE_S - t), volta: volta + 1 }
        : { fase: 'solte', resta: Math.ceil(ciclo - t), volta: volta + 1 }
}

// #endregion

// #region Aquecimentos: padrão em semitons a partir da tônica

export interface Vocalise {
    id: string
    titulo: string
    silaba: string
    dica: string
    semitons: readonly number[]
}

export const VOCALISES: readonly Vocalise[] = [
    {
        id: 'boca-fechada',
        titulo: 'Boca fechada',
        silaba: 'mmm',
        dica: 'Lábios encostados, dentes separados. Sinta vibrar perto do nariz.',
        semitons: [0, 2, 4, 2, 0],
    },
    {
        id: 'cinco-notas',
        titulo: 'Cinco notas',
        silaba: 'vi-vi-vi',
        dica: 'Ligue uma nota na outra, com a mesma força do começo ao fim.',
        semitons: [0, 2, 4, 5, 7, 5, 4, 2, 0],
    },
    {
        id: 'arpejo',
        titulo: 'Arpejo',
        silaba: 'mô',
        dica: 'Pense na nota aguda antes de chegar nela; não empurre.',
        semitons: [0, 4, 7, 12, 7, 4, 0],
    },
]

/** Subidas por exercício: aquecer é curto. */
const MAX_SUBIDAS = 8

/** Tônicas do aquecimento: sobe de meio em meio tom, sem chegar às pontas do naipe. */
export function tonicasDoAquecimento(vocalise: Vocalise, naipe: Naipe): number[] {
    const { grave, aguda } = DADOS_NAIPE[naipe]
    const alcance = Math.max(...vocalise.semitons)
    const tonicas: number[] = []
    for (let t = grave + 2; t + alcance <= aguda - 3 && tonicas.length < MAX_SUBIDAS; t++) tonicas.push(t)
    return tonicas
}

/** Uma subida: o tom por dois tempos, as notas, e uma pausa para respirar. */
export function notasDoAquecimento(vocalise: Vocalise, tonicas: readonly number[]): NotaMelodia[] {
    return tonicas.flatMap((t) => [
        { midi: t, tempos: 2 },
        ...vocalise.semitons.map((s, i) => ({ midi: t + s, tempos: i === vocalise.semitons.length - 1 ? 2 : 1 })),
        { midi: null, tempos: 2 },
    ])
}

// #endregion

// #region Peças a quatro vozes: estudos do app e hinos

/** "71 72/2 -/2" → notas MIDI com duração (1 tempo quando omitida). */
export const lerVozCoral = (texto: string): NotaMelodia[] =>
    texto
        .trim()
        .split(/\s+/)
        .map((p) => {
            const [nota, tempos] = p.split('/')
            return { midi: nota === '-' ? null : Number(nota), tempos: Number(tempos ?? 1) }
        })

const lerPeca = (d: DadosPeca): PecaCoral => {
    const [soprano, contralto, tenor, baixo] = d.vozes.map(lerVozCoral) as [Voz, Voz, Voz, Voz]
    return { ...d, vozes: { soprano, contralto, tenor, baixo } }
}
type Voz = NotaMelodia[]

const ODE_INICIO: QuatroVozes = [
    '71 71 72 74 74 72 71 69',
    '67 67 67 67 67 67 67 66',
    '62 62 64 62 59 60 62 62',
    '55 55 48 47 43 52 50 50',
]
const ODE_MEIO: QuatroVozes = ['67 67 69 71', '64 64 62 62', '59 59 57 55', '52 52 54 55']
const ODE_PAUSA: QuatroVozes = ['71/1.5 69/0.5 69/2', '62/1.5 66/0.5 66/2', '55/1.5 62/0.5 62/2', '55/1.5 50/0.5 50/2']
const ODE_FINAL: QuatroVozes = ['69/1.5 67/0.5 67/2', '62/1.5 62/0.5 62/2', '60/1.5 59/0.5 59/2', '54/1.5 55/0.5 55/2']

/** Emenda os trechos, voz por voz. */
const juntar = (...trechos: QuatroVozes[]): QuatroVozes => {
    const voz = (v: 0 | 1 | 2 | 3) => trechos.map((t) => t[v]).join(' ')
    return [voz(0), voz(1), voz(2), voz(3)]
}

const ESTUDOS: readonly DadosPeca[] = [
    {
        id: 'acorde',
        titulo: 'Montando o acorde',
        descricao: 'Uma voz entra de cada vez até o acorde ficar completo.',
        bpm: 60,
        compasso: 4,
        anacruse: 0,
        tonica: 7,
        vozes: ['-/6 71/4', '-/4 67/6', '-/2 62/8', '43/10'],
    },
    {
        id: 'amem',
        titulo: 'Amém',
        descricao: 'Dois acordes, o fim de tantos hinos. Repare: soprano e tenor descem um passo, o contralto fica.',
        bpm: 60,
        compasso: 4,
        anacruse: 0,
        tonica: 7,
        vozes: ['72/4 71/4', '67/4 67/4', '64/4 62/4', '48/4 43/4'],
    },
    {
        id: 'ode',
        titulo: 'Ode à Alegria',
        descricao: 'Beethoven (1824), em arranjo simples feito para o Music. A melodia está no soprano.',
        bpm: 72,
        compasso: 4,
        anacruse: 0,
        tonica: 7,
        frases: [0, 16],
        vozes: juntar(ODE_INICIO, ODE_MEIO, ODE_PAUSA, ODE_INICIO, ODE_MEIO, ODE_FINAL),
    },
]

export const PECAS_CORAL: readonly PecaCoral[] = [...ESTUDOS, ...HINOS].map(lerPeca)

// #endregion
