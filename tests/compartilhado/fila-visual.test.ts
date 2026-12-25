import { describe, expect, it } from 'vitest'
import { FilaVisual } from '../../src/compartilhado/fila-visual'

// #region Visual realinhado ao relógio do áudio

describe('fila visual', () => {
    it('quadro atrasado não descarta desenho: pinta todos os vencidos, em ordem, e fica no tempo certo', () => {
        const fila = new FilaVisual()
        const tela: number[] = []
        // 4 tempos a 70 bpm (~0,857 s)
        for (let t = 0; t < 4; t++) fila.agendar(() => tela.push(t), 1 + t * 0.857)
        expect(fila.descarregar(0.9)).toBe(0)
        // engasgo: o próximo quadro só vem depois de 2 tempos
        expect(fila.descarregar(1 + 0.857 * 2 + 0.01)).toBe(3)
        expect(tela).toEqual([0, 1, 2])
        // nenhum atraso acumulado: o tempo 3 aparece no seu horário
        expect(fila.descarregar(1 + 0.857 * 3)).toBe(1)
        expect(tela.at(-1)).toBe(3)
        expect(fila.tamanho).toBe(0)
    })

    it('mesmo agendado fora de ordem, pinta em ordem de hora; limpar descarta pendentes', () => {
        const fila = new FilaVisual()
        const tela: string[] = []
        fila.agendar(() => tela.push('b'), 2)
        fila.agendar(() => tela.push('a'), 1)
        fila.descarregar(5)
        expect(tela).toEqual(['a', 'b'])
        fila.agendar(() => tela.push('c'), 6)
        fila.limpar()
        fila.descarregar(10)
        expect(tela).toEqual(['a', 'b'])
    })
})

// #endregion
