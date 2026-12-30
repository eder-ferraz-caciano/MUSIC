import type { Melodia, NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'
import {
    DADOS_NAIPE,
    mod12,
    NAIPES,
    regiaoConfortavel,
    tercaNaEscala,
    type Direcao,
    type Naipe,
} from '../../../compartilhado/teoria'
import type { PecaCoral } from './coral.tipos'

// #region Afinar: alvos sorteados e nota sustentada

/** Nota da região confortável, diferente da anterior e a no máximo uma quinta dela. */
export function sortearAlvo(rng: () => number, naipe: Naipe, anterior?: number): number {
    const { grave, aguda } = regiaoConfortavel(naipe)
    const opcoes = Array.from({ length: aguda - grave + 1 }, (_, i) => grave + i).filter(
        (m) => anterior === undefined || (m !== anterior && Math.abs(m - anterior) <= 7),
    )
    return opcoes[Math.floor(rng() * opcoes.length)]!
}

/** Falha curta (consoante, vibrato) que não zera a nota sustentada. */
const FOLGA_MS = 200

/** Conta por quanto tempo a condição vale sem interrupção; devolve de 0 a 1. */
export function criarSustentacao(duracaoMs: number) {
    let inicio: number | null = null
    let ultima = 0
    return {
        ler(vale: boolean, agora: number): number {
            if (vale) {
                inicio ??= agora
                ultima = agora
            } else if (agora - ultima > FOLGA_MS) inicio = null
            return inicio === null ? 0 : Math.min(1, (ultima - inicio) / duracaoMs)
        },
        zerar() {
            inicio = null
        },
    }
}

// #endregion

// #region Coral: tom e entrada

export interface TomDaPeca {
    /** Semitons somados a todas as vozes. */
    desvio: number
    /** Classe de altura da nova tônica. */
    tom: number
}

/** Tons em que todas as vozes ainda cabem no naipe, do mais grave ao mais agudo. */
export function tonsDaPeca(peca: PecaCoral): TomDaPeca[] {
    const cabe = (desvio: number) =>
        NAIPES.every((n) =>
            peca.vozes[n].every(
                ({ midi }) =>
                    midi === null || (midi + desvio >= DADOS_NAIPE[n].grave && midi + desvio <= DADOS_NAIPE[n].aguda),
            ),
        )
    return Array.from({ length: 12 }, (_, i) => i - 6)
        .filter(cabe)
        .map((desvio) => ({ desvio, tom: mod12(peca.tonica + desvio) }))
}

export const transporVoz = (notas: readonly NotaMelodia[], desvio: number): NotaMelodia[] =>
    notas.map((n) => ({ ...n, midi: n.midi === null ? null : n.midi + desvio }))

/** Cliques antes de cantar: completam o compasso da anacruse; com menos de três, soma um compasso. */
export function cliquesDeEntrada({ compasso, anacruse }: { compasso: number; anacruse: number }): number {
    const resto = compasso - anacruse
    return resto < 3 ? resto + compasso : resto
}

// #endregion

// #region Segunda voz: a melodia no tom e na oitava da pessoa, e a terça dela

export type Tessitura = 'aguda' | 'grave'

/** Leva a melodia (escrita em Dó) para outro tom; a voz grave canta uma oitava abaixo. */
export function transporMelodia(melodia: Melodia, tom: number, tessitura: Tessitura): NotaMelodia[] {
    const desvio = (tom > 6 ? tom - 12 : tom) - (tessitura === 'grave' ? 12 : 0)
    return melodia.notas.map((n) => ({ midi: n.midi === null ? null : n.midi + desvio, tempos: n.tempos }))
}

/**
 * Terça acima ou abaixo de cada nota. Embaixo, a tônica final pede a quinta do acorde (uma quarta abaixo):
 * a terça ali mudaria o acorde de repouso.
 */
export function segundaVoz(notas: readonly NotaMelodia[], tonica: number, direcao: Direcao): NotaMelodia[] {
    return notas.map((n, i) => {
        if (n.midi === null) return { ...n }
        const repouso = direcao === 'abaixo' && i === notas.length - 1 && mod12(n.midi - tonica) === 0
        return { midi: repouso ? n.midi - 5 : tercaNaEscala(n.midi, mod12(tonica), direcao), tempos: n.tempos }
    })
}

// #endregion
