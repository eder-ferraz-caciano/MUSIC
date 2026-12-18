import { describe, expect, it } from 'vitest'
import { alturaDaNota, formulaDaCifra } from '../../../src/compartilhado/teoria'

describe('formulaDaCifra', () => {
    it('lê acidentes', () => {
        expect(alturaDaNota('F♯')).toBe(6)
        expect(alturaDaNota('Bb')).toBe(10)
    })
    it('tríades e tétrades', () => {
        expect(formulaDaCifra('C')).toMatchObject({ raiz: 0, obrigatorios: [0, 4], opcionais: [7] })
        expect(formulaDaCifra('Am7♭5')).toMatchObject({ raiz: 9, obrigatorios: [0, 3, 6, 10] })
        expect(formulaDaCifra('B°7')?.obrigatorios).toEqual([0, 3, 6, 9])
        expect(formulaDaCifra('Cm(maj7)')?.obrigatorios).toEqual([0, 3, 11])
    })
    it('extensões, alterações, sus e baixo', () => {
        expect(formulaDaCifra('F♯7♯11')?.obrigatorios).toEqual([0, 4, 6, 10])
        expect(formulaDaCifra('G13')).toMatchObject({ obrigatorios: [0, 4, 9, 10], opcionais: [2, 5, 7] })
        expect(formulaDaCifra('Dsus4')?.obrigatorios).toEqual([0, 5])
        expect(formulaDaCifra('D/F♯')).toMatchObject({ raiz: 2, baixo: 6 })
        expect(formulaDaCifra('G/F♯')?.obrigatorios).toEqual([0, 4, 11])
        expect(formulaDaCifra('E5')).toMatchObject({ obrigatorios: [0, 7], opcionais: [] })
    })
    it('rejeita cifra desconhecida', () => {
        expect(formulaDaCifra('Hm')).toBeUndefined()
        expect(formulaDaCifra('C7xyz')).toBeUndefined()
    })
})
