import {
    DO_CENTRAL,
    ESCALA_MAIOR,
    inversaoMaisProxima,
    acordeNoTeclado,
    ehTeclaPreta,
    mod12,
} from '../../../compartilhado/teoria'
import type { NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'

// #region Jogo "ache a nota"

/** Sorteia uma nota diferente da anterior; só brancas, ou as doze. */
export function sortearNota(rng: () => number, comPretas: boolean, anterior?: number): number {
    const opcoes = Array.from({ length: 12 }, (_, pc) => pc).filter(
        (pc) => pc !== anterior && (comPretas || !ehTeclaPreta(pc)),
    )
    return opcoes[Math.floor(rng() * opcoes.length)]!
}

// #endregion

// #region Exercícios de cinco notas (uma mão parada sobre Dó–Sol)

export interface ExercicioDedos {
    id: string
    rotulo: string
    mao: 'direita' | 'esquerda'
    notas: NotaMelodia[]
}

/** Graus 0–4 da posição de cinco dedos; na esquerda o mindinho fica no Dó. */
const cincoNotas = (mao: 'direita' | 'esquerda', graus: readonly number[]): NotaMelodia[] =>
    graus.map((g) => ({
        midi: DO_CENTRAL - (mao === 'direita' ? 0 : 12) + ESCALA_MAIOR[g]!,
        tempos: 1,
        dedo: mao === 'direita' ? g + 1 : 5 - g,
    }))

const SOBE_E_DESCE = [0, 1, 2, 3, 4, 3, 2, 1, 0]
const SALTANDO = [0, 2, 1, 3, 2, 4, 3, 1, 0]

export const EXERCICIOS_DEDOS: readonly ExercicioDedos[] = [
    { id: 'direita', rotulo: 'Direita: sobe e desce', mao: 'direita', notas: cincoNotas('direita', SOBE_E_DESCE) },
    { id: 'esquerda', rotulo: 'Esquerda: sobe e desce', mao: 'esquerda', notas: cincoNotas('esquerda', SOBE_E_DESCE) },
    { id: 'direita-salto', rotulo: 'Direita: saltando', mao: 'direita', notas: cincoNotas('direita', SALTANDO) },
    { id: 'esquerda-salto', rotulo: 'Esquerda: saltando', mao: 'esquerda', notas: cincoNotas('esquerda', SALTANDO) },
]

// #endregion

// #region Duas mãos: baixo na esquerda, acorde na inversão mais próxima na direita

export interface GrauProgressao {
    romano: string
    /** Semitons acima da tônica. */
    raiz: number
    sufixo: string
    intervalos: readonly number[]
}

const MAIOR = [0, 4, 7]
const MENOR = [0, 3, 7]
const grau = (romano: string, raiz: number, menor = false): GrauProgressao => ({
    romano,
    raiz,
    sufixo: menor ? 'm' : '',
    intervalos: menor ? MENOR : MAIOR,
})
const I = grau('I', 0)
const II = grau('ii', 2, true)
const IV = grau('IV', 5)
const V = grau('V', 7)
const VI = grau('vi', 9, true)

export const PROGRESSOES_TECLADO: readonly { id: string; nome: string; graus: readonly GrauProgressao[] }[] = [
    { id: 'tres-acordes', nome: 'Três acordes', graus: [I, IV, V, I] },
    { id: 'pop', nome: 'Pop e louvor', graus: [I, V, VI, IV] },
    { id: 'emotiva', nome: 'Começa no menor', graus: [VI, IV, I, V] },
    { id: 'preparada', nome: 'Volta para casa', graus: [I, VI, II, V] },
]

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

export type Levada = 'segurar' | 'pulsar'

/** Vozes para o tocador: baixo na voz 0 e uma voz por nota da mão direita; 4 tempos por acorde. */
export function vozesDuasMaos(acordes: readonly AcordeDuasMaos[], levada: Levada): NotaMelodia[][] {
    const baixo = acordes.map((a) => ({ midi: a.baixo, tempos: 4 }))
    const direita = [0, 1, 2].map((n) =>
        acordes.flatMap((a) =>
            levada === 'segurar'
                ? [{ midi: a.direita[n]!, tempos: 4 }]
                : Array.from({ length: 4 }, () => ({ midi: a.direita[n]!, tempos: 1 })),
        ),
    )
    return [baixo, ...direita]
}

// #endregion
