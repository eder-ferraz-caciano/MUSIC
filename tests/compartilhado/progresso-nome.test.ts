import { describe, expect, it } from 'vitest'
import { normalizarNome } from '../../src/compartilhado/progresso.estado'

describe('nome longo', () => {
    it('corta no limite sem deixar hífen pendurado', () => {
        expect(normalizarNome('João 🎸 Ção-Testadorzinho-Com-Nome-Muito-Comprido')).toBe(
            'João 🎸 Ção-Testadorzinho-Com',
        )
    })
})
