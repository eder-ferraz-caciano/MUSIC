import { describe, expect, it } from 'vitest'
import { lerNotacao, msColcheia, RIFFS_GUITARRA } from '../../../../src/modulos/licoes/guitarra/guitarra.riffs'
import { chordById } from '../../../../src/modulos/dicionario/dados/acordes'

describe('riffs de guitarra', () => {
    it('lê abafado e pausa', () => {
        expect(lerNotacao('E5 E5. -')).toEqual([
            { acorde: 'E5', abafado: false },
            { acorde: 'E5', abafado: true },
            { acorde: null, abafado: false },
        ])
    })
    it('todo acorde dos riffs existe no dicionário e cada riff tem 8 colcheias', () => {
        const nomes = new Set(Object.values(chordById).map((c) => c.name))
        for (const r of RIFFS_GUITARRA) {
            const golpes = lerNotacao(r.notacao)
            expect(golpes).toHaveLength(8)
            for (const g of golpes) if (g.acorde) expect(nomes.has(g.acorde), g.acorde).toBe(true)
        }
    })
    it('colcheia a 60 bpm dura meio segundo', () => expect(msColcheia(60)).toBe(500))
})
