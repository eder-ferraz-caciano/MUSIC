import { describe, expect, it } from 'vitest'
import { diaAnterior, marcarDia, sequenciaDiaria } from '../../../src/compartilhado/treino/sequencia'

// #region Sequência diária
describe('sequência diária', () => {
    it('volta um dia atravessando mês e ano', () => {
        expect(diaAnterior('2026-03-01')).toBe('2026-02-28')
        expect(diaAnterior('2026-01-01')).toBe('2025-12-31')
    })

    it('conta dias seguidos até hoje ou ontem', () => {
        const dias = ['2026-12-14', '2026-12-15', '2026-12-16']
        expect(sequenciaDiaria(dias, '2026-12-16')).toBe(3)
        expect(sequenciaDiaria(dias, '2026-12-17')).toBe(3)
        expect(sequenciaDiaria(dias, '2026-12-18')).toBe(0)
        expect(sequenciaDiaria([], '2026-12-18')).toBe(0)
    })

    it('marca o dia sem duplicar', () => {
        expect(marcarDia(['2026-12-16'], '2026-12-16')).toEqual(['2026-12-16'])
        expect(marcarDia(['2026-12-16'], '2026-12-17')).toEqual(['2026-12-16', '2026-12-17'])
    })
})
// #endregion

// #region Semana flexível
import { diasNaSemana } from '../../../src/compartilhado/treino/sequencia'
describe('diasNaSemana', () => {
    it('conta dias praticados nos últimos 7, sem zerar por um dia perdido', () => {
        const dias = ['2026-12-17', '2026-12-18', '2026-12-20', '2026-12-22', '2026-12-24']
        expect(diasNaSemana(dias, '2026-12-24')).toBe(4) // 17 está fora da janela (18–24)
        expect(diasNaSemana([], '2026-12-24')).toBe(0)
    })
})
// #endregion
