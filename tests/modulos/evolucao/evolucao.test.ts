import { describe, expect, it } from 'vitest'
import {
    calendarioPratica,
    diaUmXHoje,
    topoDoEixo,
    rotulosCalendario,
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

describe('dia 1 × hoje', () => {
    it('compara o primeiro dia com o último e escreve a frase', () => {
        const c = diaUmXHoje(
            [
                { data: '2026-11-01', valor: 12 },
                { data: '2026-11-20', valor: 20 },
                { data: '2026-12-13', valor: 30 },
            ],
            'trocas/min',
        )!
        expect(c.diferenca).toBe(18)
        expect(c.frase).toBe('Subiu 18 trocas/min em 6 semanas.')
        expect(diaUmXHoje([{ data: '2026-11-01', valor: 1 }], 'x')).toBeNull()
    })
    it('usa singular para um dia', () => {
        const c = diaUmXHoje(
            [
                { data: '2026-11-01', valor: 5 },
                { data: '2026-11-02', valor: 5 },
            ],
            '%',
        )!
        expect(c.frase).toContain('1 dia:')
    })
})

describe('eixo', () => {
    it('ritmo usa 0 a 100%; trocas se ajustam aos dados', () => {
        expect(topoDoEixo([40, 76], 100)).toBe(100)
        expect(topoDoEixo([20])).toBeCloseTo(23)
        expect(topoDoEixo([])).toBeCloseTo(11.5)
    })
})

describe('rótulos do calendário', () => {
    it('dias da semana nas linhas e mês quando muda', () => {
        const q = calendarioPratica([], '2026-12-25', 12)
        const r = rotulosCalendario(q)
        expect(r.linhas).toHaveLength(7)
        expect(r.linhas[6]).toBe('sex') // 25/12/2026 é sexta, última linha
        expect(r.colunas).toHaveLength(12)
        expect(r.colunas[0]).toBe('out')
        expect(r.colunas.filter(Boolean)).toEqual(['out', 'nov', 'dez'])
    })
})
