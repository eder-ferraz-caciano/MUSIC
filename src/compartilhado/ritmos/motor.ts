import { temposDoCompasso } from '../metronomo-calculo'
import type { GolpeRitmo, Ritmo } from './ritmos.tipos'

// #region Grade do ritmo → tempo real (puro, sem áudio)

/** Tempos cobertos pelo padrão inteiro (pode ter 2 compassos). */
export const temposDoPadrao = (r: Ritmo): number => r.golpes.length / r.porTempo

export const compassosDoPadrao = (r: Ritmo): number => temposDoPadrao(r) / temposDoCompasso(r.compasso)

/** Momento da célula em tempos, já com o suingue (a segunda nota de cada par atrasa). */
export function posicaoDaCelula(r: Ritmo, celula: number): number {
    const par = 2 / r.porTempo
    return Math.floor(celula / 2) * par + (celula % 2 ? r.suingue * par : 0)
}

/** Uma célula que cai na janela de colcheia atual. */
export interface EventoRitmo {
    celula: number
    golpe: GolpeRitmo
    /** Atraso em relação ao início da colcheia, em tempos. */
    atraso: number
    /** Duração até a célula seguinte, em tempos. */
    duracao: number
}

/**
 * Células que soam na colcheia `metade` (0 ou 1) do tempo `tempo` (contado desde o início).
 * O padrão se repete por tempos: um padrão 2/4 cabe duas vezes num compasso 4/4.
 */
export function eventosDaColcheia(r: Ritmo, tempo: number, metade: 0 | 1): EventoRitmo[] {
    const total = temposDoPadrao(r)
    const noPadrao = ((tempo % total) + total) % total
    const inicio = noPadrao + metade / 2
    const eventos: EventoRitmo[] = []
    const primeira = noPadrao * r.porTempo
    for (let celula = primeira; celula < primeira + r.porTempo; celula++) {
        const atraso = posicaoDaCelula(r, celula) - inicio
        if (atraso < -1e-9 || atraso >= 0.5 - 1e-9) continue
        eventos.push({
            celula,
            golpe: r.golpes[celula]!,
            atraso: Math.max(0, atraso),
            duracao: posicaoDaCelula(r, celula + 1) - posicaoDaCelula(r, celula),
        })
    }
    return eventos
}

/** Ritmos que cabem numa música: binários e quaternários no 4/4, ternários no 3/4. */
export const cabeNoCompasso = (r: Ritmo, tempos: 3 | 4): boolean =>
    tempos === 3 ? r.compasso === '3/4' : r.compasso === '4/4' || r.compasso === '2/4'

// #endregion
