import { describe, expect, it } from 'vitest'
import { parseListaNotas, parseNota, transporNomeAcorde } from '../../../src/compartilhado/teoria'

// #region Leitura de notas e listas
describe('parseNota / parseListaNotas', () => {
    it('lê acidentes ascii e unicode', () => {
        expect(parseNota('Bb')).toBe(10)
        expect(parseNota('c#')).toBe(1)
        expect(parseNota('F♯')).toBe(6)
        expect(parseNota('Am')).toBeUndefined()
    })
    it('aceita espaços ou vírgulas e exige 2+ notas', () => {
        expect(parseListaNotas('C E G')).toEqual(['C', 'E', 'G'])
        expect(parseListaNotas('c,e,g')).toEqual(['C', 'E', 'G'])
        expect(parseListaNotas('Db, f')).toEqual(['C#', 'F'])
        expect(parseListaNotas('C')).toBeUndefined()
        expect(parseListaNotas('Cmaj7')).toBeUndefined()
        expect(parseListaNotas('C sus')).toBeUndefined()
    })
})
// #endregion

// #region Transposição de nomes
describe('transporNomeAcorde', () => {
    it('transpõe tônica e mantém sufixo', () => {
        expect(transporNomeAcorde('C#m7', 2)).toBe('D#m7')
        expect(transporNomeAcorde('B♭maj7', 1)).toBe('Bmaj7')
        expect(transporNomeAcorde('C7♯9', -1)).toBe('B7♯9')
        expect(transporNomeAcorde('A', 3)).toBe('C')
    })
    it('transpõe o baixo', () => {
        expect(transporNomeAcorde('C/E', 2)).toBe('D/F#')
        expect(transporNomeAcorde('D/F♯', 12)).toBe('D/F♯')
    })
})
// #endregion
