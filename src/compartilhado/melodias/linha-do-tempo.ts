import type { NotaMelodia } from './melodias.tipos'

// #region Linha do tempo: várias vozes viram uma lista de instantes

/** O que muda em um instante: `null` cala a voz; voz ausente continua soando. */
export interface Instante {
    /** Tempos desde o começo. */
    em: number
    notas: { voz: number; indice: number; midi: number | null }[]
}

export const duracaoEmTempos = (notas: readonly NotaMelodia[]): number => notas.reduce((t, n) => t + n.tempos, 0)

/** Junta as vozes por instante, em ordem; notas que começam juntas ficam no mesmo item. */
export function linhaDoTempo(vozes: readonly (readonly NotaMelodia[])[]): Instante[] {
    const porTempo = new Map<number, Instante>()
    vozes.forEach((notas, voz) => {
        let em = 0
        notas.forEach((n, indice) => {
            const instante = porTempo.get(em) ?? { em, notas: [] }
            instante.notas.push({ voz, indice, midi: n.midi })
            porTempo.set(em, instante)
            em += n.tempos
        })
    })
    return [...porTempo.values()].sort((a, b) => a.em - b.em)
}

// #endregion
