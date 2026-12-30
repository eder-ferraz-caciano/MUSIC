import { describe, expect, it } from 'vitest'
import { golpesDaCelula, ganhoDoGolpe } from '../../src/compartilhado/bateria'

describe('bateria: letras da levada', () => {
    const levada = { bumbo: 'X-x-', caixa: '-aX-', chimbal: 'xoC-', baixo: 'R---' }

    it('cada letra vira peça e toque; traço é silêncio', () => {
        expect(golpesDaCelula(levada, 0)).toEqual([
            { peca: 'bumbo', toque: 'forte' },
            { peca: 'chimbal', toque: 'leve' },
        ])
        expect(golpesDaCelula(levada, 1)).toEqual([
            { peca: 'aro', toque: 'leve' },
            { peca: 'aberto', toque: 'leve' },
        ])
        expect(golpesDaCelula(levada, 2).map((g) => g.peca)).toEqual(['bumbo', 'caixa', 'conducao'])
        expect(golpesDaCelula(levada, 3)).toEqual([])
        expect(golpesDaCelula(levada, 9)).toEqual([])
    })

    it('o ganho nunca estoura', () => {
        expect(ganhoDoGolpe({ peca: 'bumbo', toque: 'forte' })).toBeLessThan(1)
    })
})
