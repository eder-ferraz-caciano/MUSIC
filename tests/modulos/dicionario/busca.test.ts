import { describe, expect, it } from 'vitest'
import { casaNomeExtenso, chaveBusca } from '../../../src/compartilhado/teoria'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import { buscarAcordesPorTexto } from '../../../src/modulos/dicionario/dicionario.acordes'

// #region Busca do Dicionário sem acentos

const nomes = (busca: string): string[] => buscarAcordesPorTexto(chordDictionary, busca).map((c) => c.fullName)

describe('busca do Dicionário', () => {
    it('ignora acentos e caixa', () => {
        expect(chaveBusca('Lá MENOR')).toBe('la menor')
        expect(nomes('la menor')).toEqual(nomes('lá menor'))
        expect(nomes('la menor')).toContain('Lá Menor')
        expect(nomes('re menor')).toContain('Ré Menor')
        expect(nomes('do maior')).toEqual(nomes('dó maior'))
    })

    it('"do maior" não traz Dó Sustenido, Fá Sustenido nem Sol Sustenido', () => {
        const r = nomes('do maior')
        expect(r).toContain('Dó Maior')
        for (const n of r) expect(n, n).not.toMatch(/Sustenido/)
    })

    it('palavras precisam ser seguidas no nome', () => {
        expect(casaNomeExtenso('do maior', 'Dó Sustenido Maior (pestana)')).toBe(false)
        expect(casaNomeExtenso('do sust', 'Dó Sustenido Maior (pestana)')).toBe(true)
        expect(casaNomeExtenso('mi men', 'Lá Menor com Mi no baixo')).toBe(false)
    })

    it('cifra continua funcionando', () => {
        expect(buscarAcordesPorTexto(chordDictionary, 'Cmaj7').map((c) => c.name)).toContain('Cmaj7')
        expect(buscarAcordesPorTexto(chordDictionary, 'Db').map((c) => c.name)).toContain('C♯')
    })
})

// #endregion
