import { describe, expect, it } from 'vitest'
import {
    criarTapTempo,
    ehTempoForte,
    limitarBpm,
    nomeAndamento,
    temposDoCompasso,
} from '../../src/compartilhado/metronomo-calculo'

// #region Metrônomo: cálculos puros
describe('metronomo-calculo', () => {
    it('limita o BPM', () => {
        expect(limitarBpm(10)).toBe(40)
        expect(limitarBpm(500)).toBe(220)
        expect(limitarBpm(99.6)).toBe(100)
        expect(limitarBpm(NaN)).toBe(40)
    })

    it('nomeia o andamento', () => {
        expect(nomeAndamento(50)).toBe('Largo')
        expect(nomeAndamento(70)).toBe('Adagio')
        expect(nomeAndamento(90)).toBe('Andante')
        expect(nomeAndamento(112)).toBe('Moderato')
        expect(nomeAndamento(140)).toBe('Allegro')
        expect(nomeAndamento(200)).toBe('Presto')
    })

    it('compassos e tempos fortes', () => {
        expect(temposDoCompasso('3/4')).toBe(3)
        expect(temposDoCompasso('6/8')).toBe(6)
        expect(ehTempoForte('6/8', 3)).toBe(true)
        expect(ehTempoForte('4/4', 2)).toBe(false)
    })

    it('tap tempo: média e reset após 2s', () => {
        const t = criarTapTempo()
        expect(t.tocar(0)).toBeNull()
        expect(t.tocar(500)).toBe(120)
        expect(t.tocar(1000)).toBe(120)
        expect(t.tocar(1600 + 50)).toBe(109)
        expect(t.tocar(5000)).toBeNull()
        expect(t.tocar(6000)).toBe(60)
    })
})
// #endregion
