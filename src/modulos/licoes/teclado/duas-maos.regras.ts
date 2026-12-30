import {
    acordeNoTeclado,
    alturaDaNota,
    ESCALA_MAIOR,
    inversaoMaisProxima,
    mod12,
    nomearNoTom,
    TONS_MAIORES,
} from '../../../compartilhado/teoria'
import type { NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'

// #region Sequências: baixo na esquerda, acorde na inversão mais próxima na direita

export interface GrauProgressao {
    romano: string
    /** Semitons acima da tônica. */
    raiz: number
    sufixo: string
    /** Três notas da mão direita; a fundamental pode ficar só na esquerda. */
    intervalos: readonly number[]
}

const MAIOR = [0, 4, 7]
/** Mão direita de cada cifra; em add9, m7 e 7 a esquerda já toca a fundamental. */
const DIREITA: Record<string, readonly number[]> = {
    '': MAIOR,
    m: [0, 3, 7],
    sus4: [0, 5, 7],
    add9: [2, 4, 7],
    m7: [3, 7, 10],
    '7': [4, 7, 10],
}
const grau = (romano: string, raiz: number, sufixo = ''): GrauProgressao => ({
    romano,
    raiz,
    sufixo,
    intervalos: DIREITA[sufixo]!,
})
const I = grau('I', 0)
const II = grau('ii', 2, 'm')
const IV = grau('IV', 5)
const V = grau('V', 7)
const VI = grau('vi', 9, 'm')

export type Modo = 'maior' | 'menor'
export interface Progressao {
    id: string
    nome: string
    modo: Modo
    graus: readonly GrauProgressao[]
    /** O que há de novo nela. */
    dica?: string
}

const SUS4 = 'sus4: a terça sobe para a quarta e pede para voltar.'
const SEM_FUNDAMENTAL = 'a direita não repete a nota do baixo, que já está na esquerda.'

export const PROGRESSOES_TECLADO: readonly Progressao[] = [
    { id: 'tres-acordes', nome: 'Três acordes', modo: 'maior', graus: [I, IV, V, I] },
    { id: 'pop', nome: 'Pop e louvor', modo: 'maior', graus: [I, V, VI, IV] },
    { id: 'emotiva', nome: 'Começa no menor', modo: 'maior', graus: [VI, IV, I, V] },
    { id: 'preparada', nome: 'Volta para casa', modo: 'maior', graus: [I, VI, II, V] },
    {
        id: 'espera',
        nome: 'Espera e resolve',
        modo: 'maior',
        graus: [I, IV, grau('Vsus4', 7, 'sus4'), V],
        dica: SUS4,
    },
    {
        id: 'louvor-aberto',
        nome: 'Louvor aberto',
        modo: 'maior',
        graus: [I, grau('Vsus4', 7, 'sus4'), grau('vi7', 9, 'm7'), grau('IVadd9', 5, 'add9')],
        dica: `${SUS4} add9 soma a nona, e o som abre. Em add9 e m7, ${SEM_FUNDAMENTAL}`,
    },
    {
        id: 'menor-banda',
        nome: 'Menor de banda',
        modo: 'menor',
        graus: [grau('i', 0, 'm'), grau('VI', 8), grau('III', 3), grau('VII', 10)],
    },
    {
        id: 'menor-cadencia',
        nome: 'Menor que resolve',
        modo: 'menor',
        graus: [grau('i', 0, 'm'), grau('iv', 5, 'm'), grau('V7', 7, '7'), grau('i', 0, 'm')],
        dica: `V7: puxa de volta para o primeiro acorde. Nele, ${SEM_FUNDAMENTAL}`,
    },
]

/** Tom maior que tem as mesmas notas do tom menor. */
const tomDaGrafia = (tonica: number, modo: Modo) => TONS_MAIORES[mod12(tonica + (modo === 'menor' ? 3 : 0))]!

const LETRAS = 'CDEFGAB'
/** Sétima elevada do tom menor: a letra antes da tônica (Sol♯ em Lá menor, e não Lá♭). */
function sensivel(nomeTonica: string, pc: number): string | null {
    const letra = LETRAS[(LETRAS.indexOf(nomeTonica[0]!) + 6) % 7]!
    const sobra = mod12(pc - alturaDaNota(letra)!)
    // Dobrado sustenido só confunde quem começa: fica o nome simples
    return sobra === 0 ? letra : sobra === 1 ? `${letra}#` : null
}

/** Nome de cada nota no tom, maior ou menor. */
export function nomearNoModo(tonica: number, modo: Modo): (pc: number) => string {
    const naEscala = nomearNoTom(tomDaGrafia(tonica, modo), ESCALA_MAIOR)
    if (modo === 'maior') return naEscala
    const setima = mod12(tonica + 11)
    return (pc) => (pc === setima && sensivel(naEscala(tonica), pc)) || naEscala(pc)
}

export interface AcordeDuasMaos {
    romano: string
    raiz: number
    sufixo: string
    baixo: number
    direita: number[]
}

/** Monta a progressão no tom, com a mão direita andando o mínimo possível. */
export function montarDuasMaos(tonica: number, graus: readonly GrauProgressao[]): AcordeDuasMaos[] {
    let anterior: number[] | null = null
    return graus.map(({ romano, raiz, sufixo, intervalos }) => {
        const pc = mod12(tonica + raiz)
        // O primeiro acorde parte da região do Dó central; os outros seguem o anterior
        const direita: number[] = inversaoMaisProxima(pc, intervalos, anterior ?? acordeNoTeclado(0, MAIOR))
        anterior = direita
        return { romano, raiz: pc, sufixo, baixo: 36 + pc, direita }
    })
}

// #endregion

// #region Levadas: um compasso por acorde

/** Um golpe: duração em tempos; negativa = pausa. */
type Golpe = number
export interface Levada {
    id: string
    rotulo: string
    dica: string
    compasso: number
    baixo: readonly Golpe[]
    /** Notas grave, média e aguda da mão direita. */
    direita: readonly [readonly Golpe[], readonly Golpe[], readonly Golpe[]]
}

const juntas = (g: readonly Golpe[]) => [g, g, g] as const

export const LEVADAS: readonly Levada[] = [
    {
        id: 'segurar',
        rotulo: 'Segura 4 tempos',
        dica: 'As duas mãos tocam no 1 e seguram. Boa para acompanhar quem canta.',
        compasso: 4,
        baixo: [4],
        direita: juntas([4]),
    },
    {
        id: 'pulsar',
        rotulo: 'Em cada tempo',
        dica: 'Esquerda no 1. Direita no 1, 2, 3 e 4.',
        compasso: 4,
        baixo: [4],
        direita: juntas([1, 1, 1, 1]),
    },
    {
        id: 'pop',
        rotulo: 'Pop de banda',
        dica: 'Esquerda no 1, no “e” do 2 e no 3, junto do bumbo. Direita em cada tempo.',
        compasso: 4,
        baixo: [1.5, 0.5, 2],
        direita: juntas([1, 1, 1, 1]),
    },
    {
        id: 'dedilhado',
        rotulo: 'Dedilhado',
        dica: 'Esquerda no 1. Direita uma nota por vez: grave, média, aguda, média, duas vezes. Para baladas.',
        compasso: 4,
        baixo: [4],
        direita: [
            [2, 2],
            [-0.5, 1, 1, 1, 0.5],
            [-1, 2, 1],
        ],
    },
    {
        id: 'contratempo',
        rotulo: 'Contratempo',
        dica: 'Esquerda no 1 e no 3. Direita curta no “e” de cada tempo, como no reggae.',
        compasso: 4,
        baixo: [2, 2],
        direita: juntas([-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, -0.5, 0.5]),
    },
    {
        id: 'valsa',
        rotulo: 'Três tempos',
        dica: 'Esquerda no 1. Direita no 2 e no 3. Serve para hinos e canções em 3/4.',
        compasso: 3,
        baixo: [3],
        direita: juntas([-1, 1, 1]),
    },
]

/** Vozes para o tocador: baixo na voz 0 e uma voz por nota da mão direita. */
export function vozesDuasMaos(acordes: readonly AcordeDuasMaos[], levada: Levada): NotaMelodia[][] {
    const voz = (golpes: readonly Golpe[], midi: (a: AcordeDuasMaos) => number): NotaMelodia[] =>
        acordes.flatMap((a) => golpes.map((g) => ({ midi: g < 0 ? null : midi(a), tempos: Math.abs(g) })))
    return [voz(levada.baixo, (a) => a.baixo), ...levada.direita.map((g, n) => voz(g, (a) => a.direita[n]!))]
}

// #endregion
