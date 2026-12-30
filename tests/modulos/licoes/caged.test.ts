import { describe, expect, it } from 'vitest'
import { pitchClassAt, type StringNumber } from '../../../src/compartilhado/teoria'
import { chordDefinitions } from '../../../src/modulos/licoes/acordes/acordes.dados'

describe('CAGED', () => {
    it('cada acorde tem as 5 formas, com uma nota por corda e todas as notas essenciais', () => {
        for (const acorde of Object.values(chordDefinitions)) {
            expect(acorde.shapes.map((s) => /Forma de \{(.)\}/.exec(s.name)?.[1]).sort(), acorde.name).toEqual([
                'A',
                'C',
                'D',
                'E',
                'G',
            ])
            for (const s of acorde.shapes) {
                const cordas = s.notes.map((n) => n.string)
                expect(new Set(cordas).size, `${acorde.name} ${s.name}`).toBe(cordas.length)
            }
        }
    })

    it('nome e texto do shape batem com o desenho', () => {
        for (const acorde of Object.values(chordDefinitions))
            for (const s of acorde.shapes) {
                const casas = s.notes.map((n) => n.fret)
                const menor = Math.min(...casas)
                expect(s.name, acorde.name).toContain(menor === 0 ? '(aberto)' : `(Casa ${menor})`)
                expect(s.desc.includes('próprio acorde aberto'), `${acorde.name} ${s.name}`).toBe(menor === 0)
                if (menor === 0) expect(s.desc).not.toContain('indicador')
            }
    })

    it('escreve as notas como o texto do acorde', () => {
        const notas = (id: string) => [...new Set(chordDefinitions[id]!.shapes[0]!.notes.map((n) => n.label))].sort()
        expect(notas('C_min')).toEqual(['C', 'Eb', 'G'])
        expect(notas('C_dom7')).toEqual(['Bb', 'C', 'E'])
        expect(notas('Cs_maj')).toEqual(['C#', 'E#', 'G#'])
        expect(notas('Ab_min')).toEqual(['Ab', 'Cb', 'Eb'])
    })

    it('todo shape tem a tônica, só notas da janela e nome coerente com a casa', () => {
        for (const acorde of Object.values(chordDefinitions)) {
            const casas = acorde.shapes.map((s) => s.name)
            expect(new Set(casas).size, acorde.name).toBe(casas.length)
            for (const s of acorde.shapes) {
                const m = /Casa (\d+)/.exec(s.name)
                const inicio = m ? Number(m[1]) : 0
                const raizes = s.notes.filter((n) => n.enfase === 'raiz')
                expect(raizes.length, `${acorde.name} ${s.name}`).toBeGreaterThan(0)
                const pcs = new Set(raizes.map((n) => pitchClassAt(n.string as StringNumber, n.fret)))
                expect(pcs.size, `${acorde.name} ${s.name}`).toBe(1)
                for (const n of s.notes) {
                    expect(n.fret, `${acorde.name} ${s.name}`).toBeGreaterThanOrEqual(inicio)
                    expect(n.fret, `${acorde.name} ${s.name}`).toBeLessThanOrEqual(inicio + 3)
                }
            }
        }
    })
})
