import { describe, expect, it } from 'vitest'
import { fretOf, midiAt, noteNameAt, pitchClassAt, scientificNoteAt } from '../../../src/compartilhado/teoria'

// #region Afinação padrão e consultas de posição
describe('afinação padrão', () => {
    it('cordas soltas: E4 B3 G3 D3 A2 E2', () => {
        expect([1, 2, 3, 4, 5, 6].map((s) => scientificNoteAt(s, 0))).toEqual(['E4', 'B3', 'G3', 'D3', 'A2', 'E2'])
    })

    it('casa 12 é a oitava da corda solta', () => {
        expect(scientificNoteAt(6, 12)).toBe('E3')
        expect(noteNameAt(5, 12)).toBe('A')
    })

    it('Dó na 5ª corda, casa 3', () => {
        expect(noteNameAt(5, 3)).toBe('C')
        expect(pitchClassAt(5, 3)).toBe(0)
        expect(scientificNoteAt(5, 3)).toBe('C3')
    })

    it('corda inválida devolve vazio', () => {
        expect(noteNameAt(0, 3)).toBe('')
        expect(scientificNoteAt(7, 0)).toBe('')
        expect(midiAt(9, 0)).toBeUndefined()
    })

    it('fretOf acha a primeira casa da nota na corda', () => {
        expect(fretOf(6, 7)).toBe(3) // G na 6ª corda
        expect(fretOf(5, 9)).toBe(0) // A solta
        expect(fretOf(6, 0)).toBe(8) // C na 6ª corda
    })
})
// #endregion
