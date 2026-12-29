import { describe, expect, it } from 'vitest'
import {
    RITMOS,
    RITMO_POR_ID,
    bpmInicial,
    bpmSeguinte,
    cabeNoCompasso,
    eventosDaColcheia,
    posicaoDaCelula,
    temposDoPadrao,
} from '../../../src/compartilhado/ritmos'

describe('motor dos ritmos', () => {
    it('toda célula de todo ritmo soa uma única vez por volta, em ordem e na posição certa', () => {
        for (const r of RITMOS) {
            const soou: number[] = []
            for (let t = 0; t < temposDoPadrao(r); t++)
                for (const metade of [0, 1] as const)
                    for (const e of eventosDaColcheia(r, t, metade)) {
                        soou.push(e.celula)
                        expect(t + metade / 2 + e.atraso).toBeCloseTo(posicaoDaCelula(r, e.celula))
                        expect(e.duracao).toBeGreaterThan(0)
                    }
            expect(soou, r.id).toEqual(r.golpes.map((_, i) => i))
        }
    })

    it('shuffle: a segunda colcheia atrasa para a terceira parte da tercina', () => {
        const r = RITMO_POR_ID['blues-shuffle']
        expect(eventosDaColcheia(r, 0, 0)[0]).toMatchObject({ celula: 0, atraso: 0 })
        const segunda = eventosDaColcheia(r, 0, 1)[0]!
        expect(segunda.atraso).toBeCloseTo(1 / 6)
        expect(segunda.duracao).toBeCloseTo(1 / 3)
    })

    it('o padrão se repete, inclusive com tempo negativo', () => {
        const r = RITMO_POR_ID.baiao
        expect(eventosDaColcheia(r, 2, 0)).toEqual(eventosDaColcheia(r, 0, 0))
        expect(eventosDaColcheia(r, -1, 0)).toEqual(eventosDaColcheia(r, 1, 0))
    })

    it('ternário só em música ternária', () => {
        expect(cabeNoCompasso(RITMO_POR_ID.valsa, 3)).toBe(true)
        expect(cabeNoCompasso(RITMO_POR_ID.valsa, 4)).toBe(false)
        expect(cabeNoCompasso(RITMO_POR_ID.samba, 4)).toBe(true)
        expect(cabeNoCompasso(RITMO_POR_ID['seis-por-oito'], 3)).toBe(false)
    })

    it('toque junto: começa lento, sobe por degraus e para no alvo', () => {
        const r = RITMO_POR_ID.pop
        const plano = { alvo: 100, inicio: 0.6 }
        expect(bpmInicial(plano)).toBe(60)
        expect([1, 3, 4, 8].map((n) => bpmSeguinte(60, plano, r, n))).toEqual([60, 60, 64, 64])
        expect(bpmSeguinte(98, plano, r, 4)).toBe(100)
        // Alvo baixou no meio: não passa dele
        expect(bpmSeguinte(90, { alvo: 80, inicio: 0.6 }, r, 1)).toBe(80)
        // Alvo baixo: o mínimo do metrônomo nunca passa do alvo
        expect(bpmInicial({ alvo: 40, inicio: 0.5 })).toBe(40)
    })
})
