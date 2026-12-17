import { describe, expect, it } from 'vitest'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { progressions } from '../../../src/modulos/dicionario/dados/progressoes'

// #region Integridade: toda progressão referencia acordes que existem no dicionário
describe('progressões', () => {
    it.each(progressions.map((p) => [p.id, p.chordIds] as const))('%s usa apenas acordes existentes', (_, ids) => {
        for (const id of ids) expect(chordById[id], id).toBeDefined()
    })

    it('ids são únicos', () => {
        const ids = progressions.map((p) => p.id)
        expect(new Set(ids).size).toBe(ids.length)
    })
})
// #endregion
