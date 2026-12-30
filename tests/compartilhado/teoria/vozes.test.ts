import { describe, expect, it } from 'vitest'
import { DADOS_NAIPE, lerVoz, NAIPES, naipesProvaveis, tercaNaEscala } from '../../../src/compartilhado/teoria'

describe('vozes', () => {
    it.each(NAIPES)('a extensão típica de %s sugere o próprio naipe', (n) => {
        expect(naipesProvaveis(DADOS_NAIPE[n])[0]).toBe(n)
    })
    it('extensão curta ou larga demais não sugere nada', () => {
        expect(naipesProvaveis({ grave: 60, aguda: 64 })).toEqual([])
        expect(naipesProvaveis({ grave: 36, aguda: 84 })).toEqual([])
    })
    it('mede a voz na oitava em que a pessoa canta', () => {
        expect(lerVoz(440, 69)).toEqual({ cents: 0, oitavas: 0 })
        expect(lerVoz(220, 69)).toEqual({ cents: 0, oitavas: -1 })
        expect(lerVoz(440 * 2 ** (20 / 1200), 69).cents).toBe(20)
        expect(lerVoz(440 * 2 ** (-200 / 1200), 69).cents).toBe(-200)
    })
    it('faz terças dentro do tom', () => {
        const C = [60, 62, 64, 65, 67, 69, 71]
        expect(C.map((m) => tercaNaEscala(m, 0, 'acima'))).toEqual([64, 65, 67, 69, 71, 72, 74])
        expect(C.map((m) => tercaNaEscala(m, 0, 'abaixo'))).toEqual([57, 59, 60, 62, 64, 65, 67])
        expect(tercaNaEscala(61, 0, 'acima')).toBe(61)
    })
})
