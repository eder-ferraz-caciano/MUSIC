import { describe, expect, it } from 'vitest'
import { diasEntre, itensParaHoje, lerCaixas, registrarResposta } from '../../../src/compartilhado/treino/revisao'

// #region Caixas de Leitner
describe('revisão espaçada', () => {
    it('conta dias entre datas, atravessando meses', () => {
        expect(diasEntre('2026-01-30', '2026-02-02')).toBe(3)
    })

    it('acerto sobe de caixa até 5; erro volta para 1', () => {
        let c = registrarResposta({}, 'nota:C:5', true, '2026-01-01')
        expect(c['nota:C:5']).toEqual({ caixa: 2, ultima: '2026-01-01' })
        for (let i = 0; i < 6; i++) c = registrarResposta(c, 'nota:C:5', true, '2026-01-01')
        expect(c['nota:C:5']!.caixa).toBe(5)
        c = registrarResposta(c, 'nota:C:5', false, '2026-01-02')
        expect(c['nota:C:5']!.caixa).toBe(1)
    })

    it('vence conforme os intervalos 0/1/3/7/14, mais atrasados primeiro', () => {
        const c = {
            a: { caixa: 1, ultima: '2026-01-10' },
            b: { caixa: 2, ultima: '2026-01-10' },
            c: { caixa: 3, ultima: '2026-01-08' },
            d: { caixa: 5, ultima: '2026-01-01' },
        }
        expect(itensParaHoje(c, '2026-01-10')).toEqual(['a'])
        expect(itensParaHoje(c, '2026-01-10')).not.toContain('c')
        expect(itensParaHoje(c, '2026-01-11')).toEqual(['a', 'b', 'c'])
        expect(itensParaHoje(c, '2026-01-14')).not.toContain('d')
        expect(itensParaHoje(c, '2026-01-15')).toEqual(['a', 'b', 'c', 'd'])
    })

    it('descarta entradas inválidas ao ler', () => {
        expect(
            lerCaixas({ x: { caixa: 9, ultima: '2026-01-01' }, y: { caixa: 2, ultima: '2026-01-01' }, z: 3 }),
        ).toEqual({
            y: { caixa: 2, ultima: '2026-01-01' },
        })
        expect(lerCaixas(null)).toEqual({})
    })
})
// #endregion
