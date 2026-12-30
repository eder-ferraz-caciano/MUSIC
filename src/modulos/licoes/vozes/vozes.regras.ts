import type { Melodia, NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'
import {
    DADOS_NAIPE,
    ESCALA_MAIOR,
    nomearNoTom,
    TONS_MAIORES,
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

/** O soprano alcança Lá5, mas não é nota para cantar em casa: ao subir o tom, para no Sol5. */
const TETO_DO_TOM = 79

/** Tons em que todas as vozes ainda cabem no naipe, do mais grave ao mais agudo. */
export function tonsDaPeca(peca: PecaCoral): TomDaPeca[] {
    const cabe = (desvio: number) =>
        NAIPES.every((n) =>
            peca.vozes[n].every(
                ({ midi }) =>
                    midi === null ||
                    (midi + desvio >= DADOS_NAIPE[n].grave &&
                        midi + desvio <= Math.min(DADOS_NAIPE[n].aguda, TETO_DO_TOM)),
            ),
        )
    return Array.from({ length: 12 }, (_, i) => i - 6)
        .filter(cabe)
        .map((desvio) => ({ desvio, tom: mod12(peca.tonica + desvio) }))
}

export const transporVoz = (notas: readonly NotaMelodia[], desvio: number): NotaMelodia[] =>
    notas.map((n) => ({ ...n, midi: n.midi === null ? null : n.midi + desvio }))

/** Uma frase da voz (0 = a primeira); as frases começam sempre em nota nova. */
export function fraseDaVoz(
    notas: readonly NotaMelodia[],
    frases: readonly number[],
    qual: number,
): readonly NotaMelodia[] {
    const [de, ate] = [frases[qual] ?? 0, frases[qual + 1] ?? Infinity]
    let em = 0
    return notas.filter((n) => {
        const inicio = em
        em += n.tempos
        return inicio >= de && inicio < ate
    })
}

/** Nomes no tom da peça; a quarta elevada, comum em hinos, sobe com sustenido (Fá♯ em Dó, e não Sol♭). */
export function nomearNoCoral(tom: number): (pc: number) => string {
    const naEscala = nomearNoTom(TONS_MAIORES[tom]!, ESCALA_MAIOR)
    const quarta = naEscala(mod12(tom + 5))
    const elevada = quarta.endsWith('b') || quarta.endsWith('♭') ? quarta[0]! : `${quarta[0]}#`
    return (pc) => (pc === mod12(tom + 6) ? elevada : naEscala(pc))
}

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
