import { describe, expect, it } from 'vitest'
import { ajustarTrecho } from '../../../src/modulos/musicas/musicas.player'

describe('trecho do loop digitado', () => {
    it('decimal, vazio e fora da faixa viram compassos inteiros válidos', () => {
        expect(ajustarTrecho(2.5, 4, 16)).toEqual([3, 4])
        expect(ajustarTrecho('', '', 16)).toEqual([1, 1])
        expect(ajustarTrecho(5, 12, 16)).toEqual([5, 12])
        expect(ajustarTrecho(8, 3, 16)).toEqual([8, 8])
        expect(ajustarTrecho(99, 99, 16)).toEqual([16, 16])
        expect(ajustarTrecho(NaN, -4, 16)).toEqual([1, 1])
    })
})
