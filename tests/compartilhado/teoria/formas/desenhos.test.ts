import { describe, expect, it } from 'vitest'
import { midiAt } from '../../../../src/compartilhado/teoria'
import {
    ALCANCE,
    desenhosDaEscala,
    desenhosDoArpejo,
    ESCALAS,
    QUALIDADE_POR_ID,
    QUALIDADES,
    type DesenhoBraco,
} from '../../../../src/compartilhado/teoria/formas'

const TONS = Array.from({ length: 12 }, (_, i) => i)
const INSTRUMENTOS = ['violao', 'guitarra'] as const
const LETRAS = ['A', 'C', 'D', 'E', 'G']

// #region Conferência de um desenho: só notas certas, sem salto nem repetição, dentro da mão
function defeitos(
    d: DesenhoBraco,
    raiz: number,
    intervalos: readonly number[],
    aberturaMaxima: number,
    podePular = false,
): string[] {
    const erros: string[] = []
    const alturas = d.tons.map((t) => midiAt(t.string, t.fret)!)
    const classe = (m: number) => (((m - raiz) % 12) + 12) % 12
    if (alturas.some((m) => !intervalos.includes(classe(m)))) erros.push('nota fora')
    // Sobe em ordem, passando por todas as notas entre a mais grave e a mais aguda
    const esperadas: number[] = []
    for (let m = alturas[0]!; m <= alturas[alturas.length - 1]!; m++)
        if (intervalos.includes(classe(m))) esperadas.push(m)
    if (alturas.join() !== esperadas.join()) erros.push('pula ou repete nota')
    if (!podePular && new Set(d.tons.map((t) => t.string)).size !== 6) erros.push('corda vazia')
    for (let s = 1; s <= 6; s++) {
        const casas = d.tons.filter((t) => t.string === s).map((t) => t.fret)
        if (Math.max(...casas) - Math.min(...casas) + 1 > 5) erros.push(`corda ${s} aberta demais`)
    }
    if (d.maiorCasa - d.menorCasa + 1 > aberturaMaxima) erros.push(`${d.maiorCasa - d.menorCasa + 1} casas`)
    if (d.menorCasa < 0) erros.push('casa negativa')
    return erros
}
// #endregion

describe.each(INSTRUMENTOS)('desenhos no %s, nos 12 tons', (instrumento) => {
    const alcance = ALCANCE[instrumento]

    it.each(ESCALAS.map((e) => [e.id, e] as const))('%s: os 5 desenhos CAGED', (_, e) => {
        for (const raiz of TONS) {
            const ds = desenhosDaEscala(raiz, e.id, 'caged', alcance)
            expect([...new Set(ds.map((d) => d.letra))].sort(), `tom ${raiz}`).toEqual(LETRAS)
            for (const d of ds) {
                expect(defeitos(d, raiz, e.intervalos, 5), `tom ${raiz} ${d.id}`).toEqual([])
                expect(d.maiorCasa).toBeLessThanOrEqual(alcance.casaMaxima)
            }
            // Cinco lugares diferentes, sem buraco: cada desenho encosta no vizinho
            expect(new Set(ds.map((d) => d.menorCasa + ':' + d.maiorCasa)).size).toBe(ds.length)
            ds.slice(1).forEach((d, i) => expect(d.menorCasa).toBeLessThanOrEqual(ds[i]!.maiorCasa + 1))
        }
    })

    it.each(ESCALAS.filter((e) => e.intervalos.length === 7).map((e) => [e.id, e] as const))(
        '%s: os 7 desenhos de 3 notas por corda',
        (_, e) => {
            for (const raiz of TONS) {
                const ds = desenhosDaEscala(raiz, e.id, '3nps', alcance)
                // No violão, um dos desenhos pode passar da última casa alcançável
                expect(new Set(ds.map((d) => d.numero)).size, `tom ${raiz}`).toBeGreaterThanOrEqual(
                    instrumento === 'violao' ? 6 : 7,
                )
                for (const d of ds) expect(defeitos(d, raiz, e.intervalos, 7), `tom ${raiz} ${d.id}`).toEqual([])
            }
        },
    )

    it.each(QUALIDADES.map((q) => q.id))('arpejo %s em 5 posições', (qualidade) => {
        for (const raiz of TONS) {
            const ds = desenhosDoArpejo({ raiz, qualidade }, alcance)
            expect([...new Set(ds.map((d) => d.letra))].sort(), `tom ${raiz}`).toEqual(LETRAS)
            for (const d of ds)
                expect(
                    defeitos(d, raiz, QUALIDADE_POR_ID[qualidade].intervalos, 5, qualidade === 'dim'),
                    `tom ${raiz} ${d.id}`,
                ).toEqual([])
        }
    })
})

// #region Desenhos conhecidos, escritos à mão
const casas = (d: DesenhoBraco) =>
    [6, 5, 4, 3, 2, 1]
        .map((s) =>
            d.tons
                .filter((t) => t.string === s)
                .map((t) => t.fret)
                .join(','),
        )
        .join(' | ')
const da = (raiz: number, id: Parameters<typeof desenhosDaEscala>[1], letra: string) =>
    casas(desenhosDaEscala(raiz, id, 'caged', ALCANCE.violao).find((d) => d.letra === letra)!)

describe('desenhos de referência', () => {
    it('pentatônica menor de Lá na 5ª casa (forma de Mi)', () =>
        expect(da(9, 'penta-menor', 'E')).toBe('5,8 | 5,7 | 5,7 | 5,7 | 5,8 | 5,8'))
    it('escala maior de Dó na 7ª casa (forma de Mi)', () =>
        expect(da(0, 'maior', 'E')).toBe('7,8,10 | 7,8,10 | 7,9,10 | 7,9,10 | 8,10 | 7,8,10'))
    it('escala maior de Dó aberta (forma de Dó)', () =>
        expect(da(0, 'maior', 'C')).toBe('0,1,3 | 0,2,3 | 0,2,3 | 0,2 | 0,1,3 | 0,1,3'))
    it('escala maior de Dó na 2ª casa (forma de Lá)', () =>
        expect(da(0, 'maior', 'A')).toBe('3,5 | 2,3,5 | 2,3,5 | 2,4,5 | 3,5,6 | 3,5'))
    it('escala menor de Lá na 5ª casa (forma de Mi)', () =>
        expect(da(9, 'menor', 'E')).toBe('5,7,8 | 5,7,8 | 5,7 | 4,5,7 | 5,6,8 | 5,7,8'))
})
// #endregion
