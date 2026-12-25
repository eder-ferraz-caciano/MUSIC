import { describe, expect, it } from 'vitest'
import { EXERCICIOS_BEND, lerBend, midiAlvo, midiBase } from '../../../../src/modulos/licoes/guitarra/guitarra.bend'

// #region Treinador de bend
const hz = (midi: number, cents = 0) => 440 * 2 ** ((midi - 69 + cents / 100) / 12)
const tom = EXERCICIOS_BEND[0]! // corda 3 casa 7 = D4 (62) → E4 (64)

describe('lerBend', () => {
    it('alvo vem da afinação (corda 3, casa 7 = Ré; um tom acima = Mi)', () => {
        expect(midiBase(tom)).toBe(62)
        expect(midiAlvo(tom)).toBe(64)
    })
    it('sem bend = progresso 0; no alvo; passou do alvo', () => {
        expect(lerBend(hz(62), tom)).toMatchObject({ progresso: 0, estado: 'falta', centsDoAlvo: -200 })
        expect(lerBend(hz(64, 10), tom)?.estado).toBe('no-alvo')
        expect(lerBend(hz(64, 60), tom)?.estado).toBe('passou')
        expect(lerBend(hz(63), tom)?.progresso).toBeCloseTo(0.5)
    })
    it('nota longe do exercício é ignorada', () => {
        expect(lerBend(hz(55), tom)).toBeNull()
        expect(lerBend(hz(70), tom)).toBeNull()
    })
})
// #endregion
