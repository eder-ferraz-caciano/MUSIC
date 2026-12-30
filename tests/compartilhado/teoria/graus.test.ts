import { describe, expect, it } from 'vitest'
import { grauDoIntervalo, nomeDaTonica, nomeDoGrau, tonicaParaNotas } from '../../../src/compartilhado/teoria'

const nomes = (tonica: string, intervalos: number[]) =>
    intervalos.map((i) => nomeDoGrau(tonica, i, intervalos)).join(' ')

describe('grafia por grau', () => {
    it.each([
        ['C', [0, 3, 7], 'C Eb G'],
        ['A', [0, 3, 5, 7, 10], 'A C D E G'],
        ['F#', [0, 2, 4, 5, 7, 9, 11], 'F# G# A# B C# D# E#'],
        ['Eb', [0, 4, 7, 11], 'Eb G Bb D'],
        ['F', [0, 2, 4, 6, 7, 9, 11], 'F G A B C D E'],
        ['B', [0, 3, 6, 10], 'B D F A'],
        ['C', [0, 4, 8], 'C E G#'],
        // Si dobrado bemol vira Lá
        ['C', [0, 3, 6, 9], 'C Eb Gb A'],
    ])('%s %j', (t, i, esperado) => expect(nomes(t, i)).toBe(esperado))

    it('mesma distância, graus diferentes conforme o conjunto', () => {
        expect(grauDoIntervalo(6, [0, 2, 4, 6, 7, 9, 11])).toBe('♯4')
        expect(grauDoIntervalo(6, [0, 3, 6, 10])).toBe('♭5')
        expect(grauDoIntervalo(9, [0, 3, 6, 9])).toBe('♭♭7')
    })

    it('troca pela enarmônica quando a usual pede acidente dobrado', () => {
        const locrio = [0, 1, 3, 5, 6, 8, 10]
        expect(tonicaParaNotas(3, true, locrio)).toBe('D#')
        expect(nomes('D#', locrio)).toBe('D# E F# G# A B C#')
        expect(tonicaParaNotas(3, true, [0, 3, 7])).toBe('Eb')
        // Diminuto com sétima: Si♭, não Lá♯
        expect(tonicaParaNotas(10, true, [0, 3, 6, 9])).toBe('Bb')
    })

    it('tônica usual em tom maior e menor', () => {
        expect([nomeDaTonica(1, false), nomeDaTonica(1, true)]).toEqual(['Db', 'C#'])
    })
})
