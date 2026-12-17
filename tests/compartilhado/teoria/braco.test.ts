import { describe, expect, it } from 'vitest'
import { tonesInRange } from '../../../src/compartilhado/teoria'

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
// #endregion
