import { describe, expect, it } from 'vitest'
import { chordById, chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import {
    acordesComNotas,
    aplicarCapo,
    casaDoCapo,
    intervalosDoAcorde,
    notasDoDiagrama,
} from '../../../src/modulos/dicionario/dicionario.acordes'

// #region Notas derivadas do diagrama
describe('notasDoDiagrama', () => {
    it('deriva as notas de acordes abertos e com pestana', () => {
        expect(notasDoDiagrama(chordById['C']!)).toEqual(['C', 'E', 'G'])
        expect(notasDoDiagrama(chordById['F']!)).toEqual(['F', 'A', 'C'])
        expect(notasDoDiagrama(chordById['Am']!)).toEqual(['A', 'C', 'E'])
        expect(intervalosDoAcorde(chordById['C']!)).toEqual([0, 4, 7])
    })
    it('transpõe as notas', () => {
        expect(notasDoDiagrama(chordById['C']!, 2)).toEqual(['D', 'F#', 'A'])
    })
    it('todo acorde tem ao menos duas notas', () => {
        for (const c of chordDictionary) expect(notasDoDiagrama(c).length, c.id).toBeGreaterThanOrEqual(2)
    })
})
// #endregion

// #region Busca por notas e capotraste
describe('busca por notas e capo', () => {
    it('filtra acordes que contêm as notas', () => {
        const ids = acordesComNotas(chordDictionary, ['C', 'E', 'G']).map((c) => c.id)
        expect(ids).toContain('C')
        expect(ids).toContain('Am7')
        expect(ids).not.toContain('D')
    })
    it('capo desloca casas e transpõe o nome', () => {
        const g = aplicarCapo(chordById['G']!, 2)
        expect(g.name).toBe('A')
        expect(notasDoDiagrama(g)).toEqual(['A', 'C#', 'E'])
        expect(casaDoCapo(-1)).toBe(0)
        expect(casaDoCapo(12)).toBe(11)
        expect(casaDoCapo(5)).toBe(5)
        expect(aplicarCapo(chordById['G']!, 0)).toBe(chordById['G'])
    })
})
// #endregion
