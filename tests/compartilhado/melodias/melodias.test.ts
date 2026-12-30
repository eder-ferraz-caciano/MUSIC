import { describe, expect, it } from 'vitest'
import { duracaoEmTempos, linhaDoTempo } from '../../../src/compartilhado/melodias/linha-do-tempo'
import { lerMelodia, MELODIAS } from '../../../src/compartilhado/melodias/melodias.dados'

describe('melodias', () => {
    it.each(MELODIAS)('$titulo fecha os compassos, termina na tônica e tem dedo em toda nota', (m) => {
        expect(duracaoEmTempos(m.notas) % m.compasso).toBe(0)
        expect(m.notas.at(-1)!.midi! % 12).toBe(m.tonica)
        for (const n of m.notas) expect(n.dedo).toBeGreaterThan(0)
    })
    it.each(MELODIAS)('$titulo: nenhuma nota atravessa a barra sem ligadura, fora a longa', (m) => {
        let em = m.compasso - m.anacruse
        for (const n of m.notas) {
            const cabe = (em % m.compasso) + n.tempos <= m.compasso
            expect(cabe || n.tempos >= m.compasso, `${m.titulo} no tempo ${em}`).toBe(true)
            em += n.tempos
        }
    })
    it('recusa nota mal escrita', () => {
        expect(() => lerMelodia('H4')).toThrow()
        expect(lerMelodia('C4:1/2 -')).toEqual([
            { midi: 60, tempos: 2, dedo: 1 },
            { midi: null, tempos: 1 },
        ])
    })
})

describe('linha do tempo', () => {
    it('junta o que começa no mesmo instante', () => {
        const l = linhaDoTempo([
            [
                { midi: 60, tempos: 1 },
                { midi: 62, tempos: 1 },
            ],
            [{ midi: 48, tempos: 2 }],
        ])
        expect(l.map((i) => [i.em, i.notas.length])).toEqual([
            [0, 2],
            [1, 1],
        ])
    })
})
