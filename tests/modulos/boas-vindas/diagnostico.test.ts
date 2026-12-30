import { describe, expect, it } from 'vitest'
import { pontoDePartida } from '../../../src/modulos/boas-vindas/diagnostico'
import { TRILHA } from '../../../src/modulos/trilha/trilha.dados'

// #region Diagnóstico inicial
describe('pontoDePartida', () => {
    it('iniciante começa no dia 1 com o timbre do instrumento', () => {
        const p = pontoDePartida({ instrumento: 'violao-nylon', experiencia: 'nunca' })
        expect(p).toMatchObject({ timbre: 'nylon', dia: 1, rota: '/trilha/dia/1' })
    })
    it('quem sabe alguns acordes pula para as batidas', () => {
        const p = pontoDePartida({ instrumento: 'guitarra', experiencia: 'alguns-acordes' })
        expect(p.timbre).toBe('electric')
        expect(TRILHA.find((d) => d.dia === p.dia)?.titulo).toMatch(/batida/i)
    })
    it('quem já toca vai calibrar o ritmo', () => {
        expect(pontoDePartida({ instrumento: 'violao-aco', experiencia: 'toco-musicas' }).rota).toBe('/trilha/dia/6')
    })
})
// #endregion

describe('teclado e voz', () => {
    it('abrem o próprio curso, com som de piano, na aula da experiência', () => {
        for (const experiencia of ['nunca', 'alguns-acordes', 'toco-musicas'] as const) {
            const t = pontoDePartida({ instrumento: 'teclado', experiencia })
            const v = pontoDePartida({ instrumento: 'voz', experiencia })
            expect([t.curso, v.curso, t.timbre, v.timbre]).toEqual(['teclado', 'vozes', 'piano', 'piano'])
            expect(t.rota).toMatch(/^\/licoes\/teclado\/./)
            expect(v.rota).toMatch(/^\/licoes\/vozes\/./)
        }
        expect(pontoDePartida({ instrumento: 'guitarra', experiencia: 'nunca' }).curso).toBeUndefined()
    })
})
