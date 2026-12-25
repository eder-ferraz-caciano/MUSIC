import { describe, expect, it } from 'vitest'
import { contar, lateralizar } from '../../src/compartilhado/texto'

describe('contar', () => {
    it('usa singular só para 1', () => {
        expect(contar(1, 'troca', 'trocas')).toBe('1 troca')
        expect(contar(0, 'troca', 'trocas')).toBe('0 trocas')
        expect(contar(7, 'troca', 'trocas')).toBe('7 trocas')
    })
})

describe('lateralizar', () => {
    it('troca os lados só para canhoto, mantendo maiúscula', () => {
        expect(lateralizar('Apoie na perna direita; mão esquerda atrás.', true)).toBe(
            'Apoie na perna esquerda; mão direita atrás.',
        )
        expect(lateralizar('Direita', true)).toBe('Esquerda')
        expect(lateralizar('perna direita', false)).toBe('perna direita')
    })
})
