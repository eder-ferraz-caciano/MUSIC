import { describe, expect, it } from 'vitest'
import { pontoDePartida } from '../../../src/modulos/boas-vindas/diagnostico'
import { TRILHA } from '../../../src/modulos/trilha/trilha.dados'

// #region Diagnóstico inicial
describe('pontoDePartida', () => {
    it('iniciante começa no dia 1 com o timbre do instrumento', () => {
        const p = pontoDePartida({ instrumento: 'violao-nylon', experiencia: 'nunca' })
        expect(p).toMatchObject({ timbre: 'nylon', dia: 1, rota: '/trilha/dia/1' })
    })
    it('quem sabe alguns acordes pula para o dia do D e da batida', () => {
        const p = pontoDePartida({ instrumento: 'guitarra', experiencia: 'alguns-acordes' })
        expect(p.timbre).toBe('electric')
        expect(TRILHA.find((d) => d.dia === p.dia)?.titulo).toContain('batida')
    })
    it('quem já toca vai calibrar o ritmo', () => {
        expect(pontoDePartida({ instrumento: 'violao-aco', experiencia: 'toco-musicas' }).rota).toBe(
            '/praticar/metronomo',
        )
    })
})
// #endregion
