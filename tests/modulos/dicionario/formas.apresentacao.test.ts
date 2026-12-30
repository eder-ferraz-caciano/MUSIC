import { describe, expect, it } from 'vitest'
import { ALCANCE, desenhosDaEscala, formasDoAcorde } from '../../../src/compartilhado/teoria/formas'
import { chordById, chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import {
    grafiaDoAcorde,
    nomeComCapo,
    pedidoDeFormas,
    posicoesSoando,
} from '../../../src/modulos/dicionario/dicionario.acordes'
import {
    caberNoBraco,
    comFormaDoDicionario,
    formaMaisProxima,
    itemDaForma,
    itemDoDesenho,
    notasEmComum,
    pintarItem,
} from '../../../src/modulos/dicionario/formas.apresentacao'

describe('aba Braço', () => {
    it('com qualquer capo, a forma do dicionário nunca passa do fim do braço', () => {
        const casaMaxima = ALCANCE.violao.casaMaxima
        for (const c of chordDictionary)
            for (let capo = 0; capo <= 11; capo++) {
                const p = pedidoDeFormas(c, capo)
                const cabe = p && caberNoBraco(p, casaMaxima)
                if (!p || !cabe) continue
                const casas = cabe.tons.map((t) => t.fret)
                expect(Math.min(...casas), `${c.id} capo ${capo}`).toBeGreaterThanOrEqual(0)
                expect(Math.max(...casas), `${c.id} capo ${capo}`).toBeLessThanOrEqual(casaMaxima)
                // O diagrama mostra as mesmas casas que o braço
                const chaves = (ts: readonly { string: number; fret: number }[]) =>
                    ts.map((t) => `${t.string}:${t.fret}`).sort()
                expect(chaves(posicoesSoando(cabe.diagrama)), `${c.id} capo ${capo}`).toEqual(chaves(cabe.tons))
            }
    })

    it('forma do CAGED uma oitava acima leva o nome dela', () => {
        const p = pedidoDeFormas(chordById['Eb']!, 7)!
        const itens = comFormaDoDicionario(
            formasDoAcorde(p, ALCANCE.violao).map((f) => itemDaForma(f, p)),
            p,
        )
        expect(itens[formaMaisProxima(itens, p.tons)]!.titulo).toBe('Forma de {A} · casa 13')
    })

    it('abre a partir do acorde do dicionário, contando o capo', () => {
        expect(pedidoDeFormas(chordById['Am']!)).toMatchObject({ raiz: 9, qualidade: 'menor' })
        expect(pedidoDeFormas(chordById['C']!, 2)).toMatchObject({ raiz: 2, qualidade: 'maior' })
        expect(pedidoDeFormas(chordById['C7flat9']!)).toBeUndefined()
    })

    it('sétima aberta sem a quinta também tem formas', () => {
        expect(pedidoDeFormas(chordById['C7']!)).toMatchObject({ raiz: 0, qualidade: '7' })
    })

    it('abre na mesma forma que o acorde mostrava', () => {
        for (const c of chordDictionary) {
            const p = pedidoDeFormas(c)
            if (!p) continue
            const itens = comFormaDoDicionario(
                formasDoAcorde(p, ALCANCE.violao).map((f) => itemDaForma(f, p)),
                p,
            )
            const casas = (ts: readonly { string: number; fret: number }[]) =>
                ts.map((t) => `${t.string}:${t.fret}`).sort()
            expect(casas(itens[formaMaisProxima(itens, p.tons)]!.tons), c.id).toEqual(casas(p.tons))
        }
    })

    it('escreve as notas do acorde como a cifra pede, com e sem capo', () => {
        const notas = (id: string, capo = 0) => {
            const g = grafiaDoAcorde(chordById[id]!, capo)
            return g.intervalos.map(g.nome).join(' ')
        }
        expect(notas('C7')).toBe('C E Bb')
        expect(notas('Cm')).toBe('C Eb G')
        expect(notas('G7b13')).toBe('G B Eb F')
        expect(notas('F7sharp11')).toBe('F A B Eb')
        expect(notas('Am', 3)).toBe('C Eb G')
        expect(nomeComCapo(chordById['D7']!, 1)).toBe('Eb7')
        expect(nomeComCapo(chordById['C']!, 0)).toBe('C')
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
