import { expect, it } from 'vitest'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import { buscarAcordesPorTexto } from '../../../src/modulos/dicionario/dicionario.acordes'

const nomes = (busca: string) => buscarAcordesPorTexto(chordDictionary, busca).map((c) => c.name)

it.each(['Cm', 'Cmin', 'C-'])('buscar "%s" traz os menores, sem os de 7ª maior', (busca) => {
    const achados = nomes(busca)
    expect(achados[0]).toBe('Cm')
    expect(achados).toContain('Cm7')
    expect(achados.filter((n) => n.startsWith('Cmaj'))).toEqual([])
})

it('"Cmaj" continua achando os de 7ª maior', () => expect(nomes('Cmaj7')[0]).toBe('Cmaj7'))

it('tríade aberta não tem pestana inteira', () => {
    expect(chordDictionary.filter((c) => c.category === 'triad_open' && c.barre).map((c) => c.name)).toEqual([])
})
