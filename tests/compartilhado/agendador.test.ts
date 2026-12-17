import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarAgendador } from '../../src/compartilhado/agendador'

// #region Agendador cancelável
describe('agendador', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('executa as ações no tempo certo', () => {
        const a = criarAgendador()
        const f = vi.fn()
        a.agendar(f, 100)
        vi.advanceTimersByTime(99)
        expect(f).not.toHaveBeenCalled()
        vi.advanceTimersByTime(1)
        expect(f).toHaveBeenCalledOnce()
        expect(a.pendentes()).toBe(0)
    })

    it('cancelarTudo impede reproduções empilhadas', () => {
        const a = criarAgendador()
        const f = vi.fn()
        a.agendar(f, 100)
        a.agendar(f, 200)
        a.cancelarTudo()
        vi.advanceTimersByTime(500)
        expect(f).not.toHaveBeenCalled()
        expect(a.pendentes()).toBe(0)
    })
})
// #endregion
