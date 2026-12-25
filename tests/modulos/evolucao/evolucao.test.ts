import { describe, expect, it } from 'vitest'
import {
    calendarioPratica,
    ganho,
    paresMedidos,
    registrar,
    seriePorDia,
    MAX_MEDICOES,
    type Medicao,
} from '../../../src/modulos/evolucao/evolucao'

// #region Evolução: séries, ganho e calendário
const m = (data: string, chave: string, valor: number, tipo: Medicao['tipo'] = 'troca'): Medicao => ({
    data,
    tipo,
    chave,
    valor,
})

describe('evolução', () => {
    const log = [
        m('2026-12-20', 'G→C', 12),
        m('2026-12-20', 'G→C', 15),
        m('2026-12-22', 'G→C', 21),
        m('2026-12-22', 'Em→Am', 30),
        m('2026-12-23', 'ritmo', 60, 'ritmo'),
    ]
    it('série guarda o melhor de cada dia, em ordem', () => {
        expect(seriePorDia(log, 'troca', 'G→C')).toEqual([
            { data: '2026-12-20', valor: 15 },
            { data: '2026-12-22', valor: 21 },
        ])
        expect(seriePorDia(log, 'ritmo')).toHaveLength(1)
    })
    it('pares do mais treinado ao menos e ganho primeiro × melhor', () => {
        expect(paresMedidos(log)).toEqual(['G→C', 'Em→Am'])
        expect(ganho(seriePorDia(log, 'troca', 'G→C'))).toEqual({ primeiro: 15, melhor: 21 })
        expect(ganho([])).toBeNull()
    })
    it('calendário termina hoje e o log tem limite', () => {
        const cal = calendarioPratica(['2026-12-24', '2026-12-20'], '2026-12-24', 2)
        expect(cal).toHaveLength(14)
        expect(cal.at(-1)).toEqual({ data: '2026-12-24', praticou: true })
        expect(cal.filter((d) => d.praticou)).toHaveLength(2)
        let grande: Medicao[] = []
        for (let i = 0; i < MAX_MEDICOES + 5; i++) grande = registrar(grande, m('2026-12-01', 'x', i))
        expect(grande).toHaveLength(MAX_MEDICOES)
    })
})
// #endregion
