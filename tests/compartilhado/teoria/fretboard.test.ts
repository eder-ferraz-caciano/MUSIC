import { describe, expect, it } from 'vitest'
import { colorTones, tonesInRange } from '../../../src/compartilhado/teoria'

// #region Geração e coloração de tons no braço
describe('tonesInRange', () => {
    const cMajorOpen = tonesInRange(0, [0, 4, 7], [0, 3])

    it('só contém notas do acorde', () => {
        expect(new Set(cMajorOpen.map((t) => t.name))).toEqual(new Set(['C', 'E', 'G']))
    })

    it('varre da corda grave para a aguda', () => {
        expect(cMajorOpen[0]!.string).toBe(6)
        expect(cMajorOpen.at(-1)!.string).toBe(1)
    })

    it('registra o intervalo de cada tom', () => {
        const c = cMajorOpen.find((t) => t.string === 5 && t.fret === 3)
        expect(c).toMatchObject({ name: 'C', interval: 0 })
        const e = cMajorOpen.find((t) => t.string === 4 && t.fret === 2)
        expect(e).toMatchObject({ name: 'E', interval: 4 })
    })
})

describe('colorTones', () => {
    const tones = tonesInRange(0, [0, 3, 7, 10], [8, 8]) // Cm7 na casa 8
    const colors = { root: 'R', third: 'T', other: 'O', specials: [{ interval: 10, color: 'S' }] }

    it('aplica sobrescrita, raiz, terça e demais', () => {
        const byLabel = Object.fromEntries(colorTones(tones, colors).map((n) => [n.label, n.color]))
        expect(byLabel).toMatchObject({ C: 'R', 'D#': 'T', G: 'O', 'A#': 'S' })
    })

    it('sem cor de terça, a terça usa a cor neutra', () => {
        const n = colorTones(tones, { root: 'R', other: 'O' })
        expect(n.find((x) => x.label === 'D#')!.color).toBe('O')
    })
})
// #endregion
