import { describe, expect, it } from 'vitest'
import { ALCANCE, desenhosDaEscala, formasDoAcorde } from '../../../src/compartilhado/teoria/formas'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { pedidoDeFormas } from '../../../src/modulos/dicionario/dicionario.acordes'
import {
    itemDaForma,
    itemDoDesenho,
    notasEmComum,
    pintarItem,
} from '../../../src/modulos/dicionario/formas.apresentacao'

describe('aba Braço', () => {
    it('abre a partir do acorde do dicionário, contando o capo', () => {
        expect(pedidoDeFormas(chordById['Am']!)).toEqual({ raiz: 9, qualidade: 'menor' })
        expect(pedidoDeFormas(chordById['C']!, 2)).toEqual({ raiz: 2, qualidade: 'maior' })
        expect(pedidoDeFormas(chordById['C7flat9']!)).toBeUndefined()
    })

    it('a inversão ganha o baixo na cifra, bem escrito', () => {
        const p = { raiz: 0, qualidade: 'menor' } as const
        const formas = formasDoAcorde(p, ALCANCE.violao).filter((f) => f.familia === 'triade' && f.inversao === 1)
        expect(formas.map((f) => itemDaForma(f, p).diagrama!.name)).toEqual(['Cm/Eb', 'Cm/Eb', 'Cm/Eb'])
    })

    it('o vizinho aparece apagado e nunca cobre a forma atual', () => {
        const itens = desenhosDaEscala(9, 'penta-menor', 'caged', ALCANCE.violao).map(itemDoDesenho)
        const o = { tonica: 'A', intervalos: [0, 3, 5, 7, 10], rotulo: 'notas' } as const
        const notas = pintarItem(itens[1], [itens[0], itens[2]], o)
        expect(notas.filter((n) => !n.apagada)).toHaveLength(12)
        expect(new Set(notas.map((n) => `${n.string}:${n.fret}`)).size).toBe(notas.length)
        // Cada desenho divide uma nota por corda com o seguinte
        itens.slice(1).forEach((d, i) => expect(notasEmComum(itens[i], d)).toBe(6))
    })
})
