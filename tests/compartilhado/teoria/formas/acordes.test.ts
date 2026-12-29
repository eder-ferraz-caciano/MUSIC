import { describe, expect, it } from 'vitest'
import {
    ALCANCE,
    defeitosDaForma,
    formasDoAcorde,
    QUALIDADE_POR_ID,
    QUALIDADES,
    type CordaForma,
    type DedoMao,
    type FormaAcorde,
    type IdQualidade,
} from '../../../../src/compartilhado/teoria/formas'
import { pitchClassAt, type StringNumber } from '../../../../src/compartilhado/teoria'
import { chordDictionary } from '../../../../src/modulos/dicionario/dados/acordes'
import { digitar } from '../../../../src/compartilhado/teoria/formas/digitar'

// #region Percorre os 12 tons, todos os tipos e os dois instrumentos
const TONS = Array.from({ length: 12 }, (_, i) => i)
const INSTRUMENTOS = ['violao', 'guitarra'] as const
const escrever = (f: FormaAcorde) =>
    [6, 5, 4, 3, 2, 1].map((s) => f.cordas.find((c) => c.corda === s)?.casa ?? 'x').join(' ')
const dedos = (f: FormaAcorde) =>
    [6, 5, 4, 3, 2, 1].map((s) => f.cordas.find((c) => c.corda === s)?.dedo ?? '-').join('')

describe.each(INSTRUMENTOS)('formas de acorde no %s', (instrumento) => {
    const alcance = ALCANCE[instrumento]

    it.each(QUALIDADES.map((q) => q.id))('%s: toda digitação passa na conferência, nos 12 tons', (qualidade) => {
        const defeitos = TONS.flatMap((raiz) =>
            formasDoAcorde({ raiz, qualidade }, alcance).flatMap((f) =>
                defeitosDaForma({ raiz, intervalos: QUALIDADE_POR_ID[qualidade].intervalos, ...f }).map(
                    (d) => `${raiz} ${f.familia} ${escrever(f)} [${dedos(f)}]: ${d}`,
                ),
            ),
        )
        expect(defeitos).toEqual([])
    })

    it('nenhuma forma passa do alcance do instrumento', () => {
        for (const raiz of TONS)
            for (const { id } of QUALIDADES)
                for (const f of formasDoAcorde({ raiz, qualidade: id }, alcance))
                    expect(f.maiorCasa).toBeLessThanOrEqual(alcance.casaMaxima)
    })

    it('maior e menor têm as 5 formas do CAGED em todos os tons', () => {
        for (const raiz of TONS)
            for (const qualidade of ['maior', 'menor'] as const) {
                const letras = formasDoAcorde({ raiz, qualidade }, alcance).flatMap((f) =>
                    f.familia === 'caged' ? [f.letra] : [],
                )
                expect([...new Set(letras)].sort(), `${raiz} ${qualidade}`).toEqual(['A', 'C', 'D', 'E', 'G'])
            }
    })

    /** Inversões diferentes de uma família, somando os grupos de cordas. */
    const contar = (raiz: number, qualidade: IdQualidade, familia: string) =>
        new Set(
            formasDoAcorde({ raiz, qualidade }, alcance)
                .filter((f) => f.familia === familia)
                .map((f) => `${f.cordas.map((c) => c.corda).join('')}-${f.inversao}`),
        ).size

    // No violão, a forma de 5 casas que só caberia perto da pestana fica de fora: a mão não abre
    const falta = instrumento === 'violao' ? 2 : 0

    it.each(['maior', 'menor', 'dim', 'aum'] as const)('tríade %s: 3 inversões em 3 grupos de cordas', (q) => {
        for (const raiz of TONS)
            expect(contar(raiz, q, 'triade'), `${raiz}`).toBeGreaterThanOrEqual(9 - (q === 'dim' ? falta : 0))
    })

    it.each(['7M', '7', 'm7', 'm7b5', 'dim7'] as const)(
        '%s: 4 inversões em drop 2 (3 grupos) e drop 3 (2 grupos)',
        (q) => {
            for (const raiz of TONS) {
                expect(contar(raiz, q, 'drop2'), `${raiz} drop 2`).toBeGreaterThanOrEqual(12 - falta)
                expect(contar(raiz, q, 'drop3'), `${raiz} drop 3`).toBeGreaterThanOrEqual(8 - falta)
            }
        },
    )
})
// #endregion

// #region Digitações conhecidas, para o gerador não inventar dedos estranhos
const dedosDe = (casas: (number | null)[]) =>
    digitar(casas)!
        .dedos.map((d) => d ?? '-')
        .join('')

describe('dedos usuais', () => {
    it.each([
        ['Mi aberto', [0, 2, 2, 1, 0, 0], '-231--'],
        ['Lá menor aberto', [null, 0, 2, 2, 1, 0], '--231-'],
        ['Dó aberto', [null, 3, 2, 0, 1, 0], '-32-1-'],
        ['Fá com pestana', [1, 3, 3, 2, 1, 1], '134211'],
        ['Fá menor com pestana', [1, 3, 3, 1, 1, 1], '134111'],
        ['Si menor com pestana', [null, 2, 4, 4, 3, 2], '-13421'],
        ['Si maior com pestana', [null, 2, 4, 4, 4, 2], '-12341'],
        ['Sol 7M (drop 3)', [3, null, 4, 4, 3, null], '2-341-'],
        ['Sol 7 (drop 3)', [3, null, 3, 4, 3, null], '2-341-'],
        ['Sol m7 (drop 3)', [3, null, 3, 3, 3, null], '2-341-'],
        ['forma de Dó na casa 2', [null, 5, 4, 2, 3, 2], '-43121'],
        ['forma de Ré na casa 2', [null, null, 2, 4, 5, 4], '--1243'],
    ])('%s', (_, casas, esperado) => expect(dedosDe(casas as (number | null)[])).toBe(esperado))
})
// #endregion

// #region O conferidor precisa reprovar o que está errado
describe('conferência', () => {
    const fa = () => formasDoAcorde({ raiz: 5, qualidade: 'maior' }, ALCANCE.violao).find((f) => f.letra === 'E')!
    const conferir = (f: FormaAcorde, qualidade: IdQualidade = 'maior') =>
        defeitosDaForma({ raiz: 5, intervalos: QUALIDADE_POR_ID[qualidade].intervalos, ...f })

    it('aceita o Fá com pestana', () => expect(conferir(fa())).toEqual([]))
    it('reprova nota errada, dedos trocados, pestana sobre corda mais baixa e abertura grande', () => {
        expect(conferir(fa(), 'menor')).not.toEqual([])
        const trocado = { ...fa(), cordas: fa().cordas.map((c) => (c.dedo === 2 ? { ...c, dedo: 4 as const } : c)) }
        expect(conferir(trocado).join()).toMatch(/dedo 3 à frente|em duas casas/)
        const cala = { ...fa(), cordas: fa().cordas.map((c) => (c.corda === 2 ? { ...c, casa: 0 } : c)) }
        expect(conferir(cala).join()).toContain('pestana cala a corda 2')
        const larga = { ...fa(), cordas: fa().cordas.map((c) => (c.corda === 5 ? { ...c, casa: 8 } : c)) }
        expect(conferir(larga).join()).toContain('abertura')
    })
})
// #endregion

// #region O dicionário escrito à mão passa pela mesma conferência
describe('acordes do dicionário', () => {
    it.each(chordDictionary.map((c) => [c.id, c] as const))('%s', (_, c) => {
        const cordas = c.positions.map((p) => ({
            corda: p.string,
            casa: p.fret,
            dedo: p.fret > 0 ? (p.finger as CordaForma['dedo']) : undefined,
            intervalo: pitchClassAt(p.string, p.fret),
        }))
        // Aqui interessa a mão: as notas do acorde já têm teste próprio
        const intervalos = [...new Set(cordas.map((x) => x.intervalo))]
        const dedo =
            c.barre && c.positions.find((p) => p.fret === c.barre!.fret && p.string === c.barre!.fromString)?.finger
        const pestana = c.barre && {
            casa: c.barre.fret,
            dedo: dedo as DedoMao,
            de: Math.max(c.barre.fromString, c.barre.toString) as StringNumber,
            ate: Math.min(c.barre.fromString, c.barre.toString) as StringNumber,
        }
        expect(defeitosDaForma({ raiz: 0, intervalos, cordas, pestana })).toEqual([])
    })
})
// #endregion
