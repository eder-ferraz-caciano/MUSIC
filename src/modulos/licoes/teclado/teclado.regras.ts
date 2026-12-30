import { DO_CENTRAL, ehTeclaPreta, ESCALA_MAIOR } from '../../../compartilhado/teoria'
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
