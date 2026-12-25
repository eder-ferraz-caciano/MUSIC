import { describe, expect, it } from 'vitest'
import { padraoBanda } from '../../src/compartilhado/banda.padrao'

// #region Padrão da banda de apoio
const golpes = (tempos: number, campo: 'bumbo' | 'caixa' | 'baixo') =>
    Array.from({ length: tempos * 2 }, (_, g) => g).filter((g) => padraoBanda(g, tempos)[campo])

describe('padraoBanda', () => {
    it('4/4: bumbo e baixo no 1 e 3, caixa no 2 e 4', () => {
        expect(golpes(4, 'bumbo')).toEqual([0, 4])
        expect(golpes(4, 'baixo')).toEqual([0, 4])
        expect(golpes(4, 'caixa')).toEqual([2, 6])
    })
    it('3/4: bumbo no 1, caixa no 2 e 3; chimbal sempre', () => {
        expect(golpes(3, 'bumbo')).toEqual([0])
        expect(golpes(3, 'caixa')).toEqual([2, 4])
        expect(padraoBanda(5, 3).chimbal).toBe(true)
    })
})
// #endregion
