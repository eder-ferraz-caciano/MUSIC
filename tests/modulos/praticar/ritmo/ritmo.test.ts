import { describe, expect, it } from 'vitest'
import {
    avaliarToque,
    calibrarLatencia,
    comProximoClique,
    desvioMs,
    lerLatencia,
    precisao,
    salvarLatencia,
} from '../../../../src/modulos/praticar/ritmo/ritmo'

// #region Ritmo com latência calibrada
describe('ritmo', () => {
    it('desvio vai para o clique mais próximo (sinal = antes/depois)', () => {
        const cliques = [1, 1.5, 2]
        expect(desvioMs(1.52, cliques)).toBeCloseTo(20)
        expect(desvioMs(1.97, cliques)).toBeCloseTo(-30)
        expect(desvioMs(1, [])).toBeNull()
    })

    it('calibra pela mediana quando os toques são consistentes', () => {
        expect(calibrarLatencia([110, 120, 115, 125, 118, 300, 122, 119])).toBe(120)
        expect(calibrarLatencia([0, 200, -150, 90, 10, 250, -100, 40])).toBeNull() // toques soltos
        expect(calibrarLatencia([100, 110])).toBeNull() // poucos toques
        // Meio firme, pontas soltas: o IQR passa, mas o desvio padrão reprova (caso do QA, 287 ms)
        expect(calibrarLatencia([180, 270, 280, 287, 290, 300, 380, -200])).toBeNull()
    })

    it('avalia descontando a latência e calcula a precisão', () => {
        expect(avaliarToque(130, 120)).toBe('no-tempo')
        expect(avaliarToque(60, 120)).toBe('adiantado')
        expect(avaliarToque(200, 120)).toBe('atrasado')
        expect(precisao(['no-tempo', 'atrasado', 'no-tempo', 'adiantado'])).toBe(50)
        expect(precisao([])).toBe(0)
    })

    it('quem bate bem antes do clique ainda não agendado sai adiantado, não atrasado', () => {
        // 80 bpm: cliques a cada 0,75 s; o de 1,5 s ainda não foi agendado quando a batida vem em 1,38 s
        const d = desvioMs(1.38, comProximoClique([0, 0.75], 0.75))!
        expect(d).toBeCloseTo(-120)
        expect(avaliarToque(d, 0)).toBe('adiantado')
        expect(comProximoClique([], 0.75)).toEqual([])
    })
    it('guarda a latência no aparelho', () => {
        const m = new Map<string, string>()
        const armazem = {
            getItem: (k: string) => m.get(k) ?? null,
            setItem: (k: string, v: string) => void m.set(k, v),
        }
        expect(lerLatencia(armazem)).toBeNull()
        salvarLatencia(95, armazem)
        expect(lerLatencia(armazem)).toBe(95)
    })
})
// #endregion
