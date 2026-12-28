import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { usarDispensaAutomatica } from '../../src/compartilhado/dispensa-automatica'

// #region Aviso global some sozinho em 5 s e volta com um motivo novo
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('dispensa automática do aviso', () => {
    it('some em 5 s, não antes', () => {
        const motivo = ref('carregando')
        const dispensado = usarDispensaAutomatica(() => motivo.value, 5000)
        vi.advanceTimersByTime(4999)
        expect(dispensado.value).toBe(false)
        vi.advanceTimersByTime(1)
        expect(dispensado.value).toBe(true)
    })

    it('motivo novo mostra de novo e reinicia a contagem', () => {
        const motivo = ref('carregando')
        const dispensado = usarDispensaAutomatica(() => motivo.value, 5000)
        vi.advanceTimersByTime(5000)
        motivo.value = 'indisponivel'
        expect(dispensado.value).toBe(false)
        vi.advanceTimersByTime(5000)
        expect(dispensado.value).toBe(true)
    })

    it('sem motivo não conta tempo', () => {
        const motivo = ref('')
        const dispensado = usarDispensaAutomatica(() => motivo.value, 5000)
        vi.advanceTimersByTime(10000)
        expect(dispensado.value).toBe(false)
    })
})
// #endregion
