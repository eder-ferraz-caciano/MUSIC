import { describe, expect, it } from 'vitest'
import { duracaoEmTempos, linhaDoTempo } from '../../../../src/compartilhado/melodias/linha-do-tempo'
import { melodiaPorId, MELODIAS } from '../../../../src/compartilhado/melodias/melodias.dados'
import { DADOS_NAIPE, mod12, NAIPES } from '../../../../src/compartilhado/teoria'
import {
    faseDaRespiracao,
    notasDoAquecimento,
    PECAS_CORAL,
    tonicasDoAquecimento,
    VOCALISES,
} from '../../../../src/modulos/licoes/vozes/vozes.dados'
import {
    cliquesDeEntrada,
    fraseDaVoz,
    nomearNoCoral,
    criarSustentacao,
    segundaVoz,
    sortearAlvo,
    tonsDaPeca,
    transporMelodia,
    transporVoz,
} from '../../../../src/modulos/licoes/vozes/vozes.regras'

// #region Coral
/** Altura de cada voz em cada instante (a que segue soando também). */
const colunas = (vozes: (typeof PECAS_CORAL)[number]['vozes']) => {
    const agora: (number | null)[] = [null, null, null, null]
    return linhaDoTempo(NAIPES.map((n) => vozes[n])).map((i) => {
        i.notas.forEach((n) => (agora[n.voz] = n.midi))
        return [...agora]
    })
}

describe.each(PECAS_CORAL)('coral: $titulo', (peca) => {
    const { vozes } = peca
    it('todas as vozes duram o mesmo e cabem no naipe', () => {
        expect(new Set(NAIPES.map((n) => duracaoEmTempos(vozes[n]))).size).toBe(1)
        for (const n of NAIPES)
            for (const { midi } of vozes[n])
                if (midi !== null) {
                    expect(midi).toBeGreaterThanOrEqual(DADOS_NAIPE[n].grave)
                    expect(midi).toBeLessThanOrEqual(DADOS_NAIPE[n].aguda)
                }
    })
    it('fecha os compassos', () => {
        const { compasso } = peca
        if (peca.id !== 'acorde') expect(duracaoEmTempos(vozes.soprano) % compasso).toBe(0)
    })
    it('termina no acorde da tônica, com ela no baixo', () => {
        expect(mod12(vozes.baixo.at(-1)!.midi!)).toBe(peca.tonica)
        for (const n of NAIPES) expect([0, 4, 7]).toContain(mod12(vozes[n].at(-1)!.midi! - peca.tonica))
    })
    it('troca de tom: ao menos três, todos dentro dos naipes', () => {
        const tons = tonsDaPeca(peca)
        expect(tons.length).toBeGreaterThanOrEqual(3)
        expect(tons.map((t) => t.desvio)).toContain(0)
        for (const { desvio } of tons)
            for (const n of NAIPES)
                for (const { midi } of transporVoz(vozes[n], desvio))
                    if (midi !== null) {
                        expect(midi).toBeGreaterThanOrEqual(DADOS_NAIPE[n].grave)
                        expect(midi).toBeLessThanOrEqual(DADOS_NAIPE[n].aguda)
                    }
    })
    it('frases: as quatro vozes duram o mesmo em cada uma e juntas dão a peça', () => {
        const { frases = [0] } = peca
        for (const n of NAIPES) expect(frases.flatMap((_, i) => fraseDaVoz(vozes[n], frases, i))).toEqual(vozes[n])
        frases.forEach((_, i) =>
            expect(new Set(NAIPES.map((n) => duracaoEmTempos(fraseDaVoz(vozes[n], frases, i)))).size).toBe(1),
        )
    })
    it('vozes não se cruzam', () => {
        for (const c of colunas(vozes)) {
            const soando = c.filter((m) => m !== null)
            expect(soando).toEqual([...soando].sort((a, b) => b - a))
        }
    })
    it('sem quintas nem oitavas paralelas', () => {
        const cs = colunas(vozes)
        for (let i = 1; i < cs.length; i++)
            for (let a = 0; a < 4; a++)
                for (let b = a + 1; b < 4; b++) {
                    const [a0, b0, a1, b1] = [cs[i - 1]![a], cs[i - 1]![b], cs[i]![a], cs[i]![b]]
                    if (
                        a0 == null ||
                        b0 == null ||
                        a1 == null ||
                        b1 == null ||
                        Math.sign(a1 - a0) !== Math.sign(b1 - b0) ||
                        a0 === a1
                    )
                        continue
                    const [de, para] = [mod12(a0 - b0), mod12(a1 - b1)]
                    expect(de === para && (de === 0 || de === 7), `instante ${i}, vozes ${a} e ${b}`).toBe(false)
                }
    })
})

it('Amazing Grace do coral traz a mesma melodia da lição, em Sol', () => {
    const melodia = (ns: readonly { midi: number | null; tempos: number }[]) => ns.map((n) => [n.midi, n.tempos])
    const licao = transporVoz(melodiaPorId('amazing-grace').notas, -5)
    const coral = PECAS_CORAL.find((p) => p.id === 'amazing-grace')!.vozes.soprano
    expect(melodia(coral)).toEqual(melodia(licao))
})

it('nomes no coral: quarta elevada com sustenido, sétima menor com bemol', () => {
    const quarta = (t: number) => nomearNoCoral(t)(mod12(t + 6)).replace('♯', '#')
    expect([0, 2, 4, 5, 6, 7, 1, 3].map(quarta)).toEqual(['F#', 'G#', 'A#', 'B', 'B#', 'C#', 'G', 'A'])
    expect(nomearNoCoral(0)(10).replace('♭', 'b')).toBe('Bb')
})

it('contagem de entrada completa a anacruse', () => {
    expect(cliquesDeEntrada({ compasso: 4, anacruse: 0 })).toBe(4)
    expect(cliquesDeEntrada({ compasso: 4, anacruse: 1 })).toBe(3)
    expect(cliquesDeEntrada({ compasso: 3, anacruse: 1 })).toBe(5)
})

it('a Ode do coral traz a mesma melodia da lição, em Sol', () => {
    const coral = PECAS_CORAL.find((p) => p.id === 'ode')!.vozes.soprano
    expect(coral).toEqual(melodiaPorId('ode-a-alegria').notas.map((n) => ({ midi: n.midi! + 7, tempos: n.tempos })))
})
// #endregion

// #region Respiração, aquecimento e afinação
it('respiração: inspira 4, solta e termina', () => {
    expect(faseDaRespiracao(0, 8)).toEqual({ fase: 'inspire', resta: 4, volta: 1 })
    expect(faseDaRespiracao(4, 8)).toEqual({ fase: 'solte', resta: 8, volta: 1 })
    expect(faseDaRespiracao(12, 8)).toEqual({ fase: 'inspire', resta: 4, volta: 2 })
    expect(faseDaRespiracao(48, 8)).toBeNull()
})

it.each(NAIPES)('aquecimento de %s sobe ao menos 1 tom, dentro da voz', (naipe) => {
    for (const v of VOCALISES) {
        const tonicas = tonicasDoAquecimento(v, naipe)
        expect(tonicas.length, v.id).toBeGreaterThanOrEqual(2)
        for (const { midi } of notasDoAquecimento(v, tonicas))
            if (midi !== null) expect(midi).toBeLessThan(DADOS_NAIPE[naipe].aguda)
    }
})

it('alvos ficam perto do anterior e mudam sempre', () => {
    let anterior: number | undefined
    for (let i = 0; i < 100; i++) {
        const novo = sortearAlvo(() => (i * 0.37) % 1, 'tenor', anterior)
        if (anterior !== undefined) {
            expect(novo).not.toBe(anterior)
            expect(Math.abs(novo - anterior)).toBeLessThanOrEqual(7)
        }
        anterior = novo
    }
})

it('nota sustentada aguenta falha curta e zera na longa', () => {
    const s = criarSustentacao(1000)
    expect(s.ler(true, 0)).toBe(0)
    expect(s.ler(true, 500)).toBe(0.5)
    expect(s.ler(false, 600)).toBe(0.5)
    expect(s.ler(true, 1000)).toBe(1)
    expect(s.ler(false, 1300)).toBe(0)
})
// #endregion

// #region Segunda voz
describe('segunda voz', () => {
    it.each(MELODIAS)('$titulo: sempre em terças, com repouso no acorde', (m) => {
        for (const tom of [0, 2, 7, 10]) {
            const notas = transporMelodia(m, tom, 'aguda')
            expect(mod12(notas.at(-1)!.midi!)).toBe(tom)
            const acima = segundaVoz(notas, tom, 'acima')
            const abaixo = segundaVoz(notas, tom, 'abaixo')
            notas.forEach((n, i) => {
                expect([3, 4]).toContain(acima[i]!.midi! - n.midi!)
                if (i < notas.length - 1) expect([3, 4]).toContain(n.midi! - abaixo[i]!.midi!)
            })
            expect(notas.at(-1)!.midi! - abaixo.at(-1)!.midi!).toBe(5)
        }
    })
})
// #endregion
