import { describe, expect, it } from 'vitest'
import { contar } from '../../src/compartilhado/texto'

describe('contar', () => {
    it('usa singular só para 1', () => {
        expect(contar(1, 'troca', 'trocas')).toBe('1 troca')
        expect(contar(0, 'troca', 'trocas')).toBe('0 trocas')
        expect(contar(7, 'troca', 'trocas')).toBe('7 trocas')
    })
})
