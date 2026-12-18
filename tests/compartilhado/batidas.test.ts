import { describe, expect, it } from 'vitest'
import { BATIDAS, golpeNoInstante } from '../../src/compartilhado/batidas'

describe('batidas', () => {
    it('cada padrão tem tempos × 2 golpes', () => {
        for (const b of Object.values(BATIDAS)) expect(b.golpes.length, b.id).toBe(b.tempos * 2)
    })
    it('avança uma colcheia a cada meio tempo', () => {
        expect(golpeNoInstante(BATIDAS.basica, 60, 0)).toBe(0)
        expect(golpeNoInstante(BATIDAS.basica, 60, 0.5)).toBe(1)
        expect(golpeNoInstante(BATIDAS.basica, 60, 4)).toBe(0)
    })
})
