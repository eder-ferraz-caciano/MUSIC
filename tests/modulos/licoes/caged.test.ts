import { describe, expect, it } from 'vitest'
import { pitchClassAt, type StringNumber } from '../../../src/compartilhado/teoria'
import { casaDaFormaCaged, chordDefinitions } from '../../../src/modulos/licoes/acordes/acordes.dados'

describe('CAGED', () => {
    it('casa da forma: C aberto em Dó, A na casa 3, E na casa 8', () => {
        expect(casaDaFormaCaged(0, 0)).toBe(0)
        expect(casaDaFormaCaged(0, 9)).toBe(3)
        expect(casaDaFormaCaged(0, 4)).toBe(8)
        expect(casaDaFormaCaged(7, 7)).toBe(0)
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
