import { describe, expect, it } from 'vitest'
import { midiToNote, mod12, noteName, NOTE_NAMES } from '../../../src/compartilhado/teoria'

// #region Notas e classes de altura
describe('notas', () => {
    it('tem 12 nomes cromáticos com sustenido', () => {
        expect(NOTE_NAMES).toHaveLength(12)
        expect(NOTE_NAMES[1]).toBe('C#')
    })

    it('mod12 é sempre positivo', () => {
        expect(mod12(-1)).toBe(11)
        expect(mod12(25)).toBe(1)
    })

    it('noteName aceita valores fora de 0–11', () => {
        expect(noteName(12)).toBe('C')
        expect(noteName(-3)).toBe('A')
    })

    it('midiToNote usa notação científica (60 = C4)', () => {
        expect(midiToNote(60)).toBe('C4')
        expect(midiToNote(40)).toBe('E2')
        expect(midiToNote(61)).toBe('C#4')
    })
})
// #endregion
