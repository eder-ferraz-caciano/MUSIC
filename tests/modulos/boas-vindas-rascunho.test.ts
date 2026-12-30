import { describe, expect, it } from 'vitest'
import { interpretarRascunho } from '../../src/modulos/boas-vindas/rascunho'

describe('rascunho das boas-vindas', () => {
    it('volta igual e descarta o que estiver estragado', () => {
        const r = { nome: 'Ana', instrumento: 'guitarra', experiencia: 'nunca' }
        expect(interpretarRascunho(JSON.stringify(r))).toEqual(r)
        for (const ruim of [null, '{oops', '{}', JSON.stringify({ ...r, instrumento: 'banjo' })])
            expect(interpretarRascunho(ruim)).toBeNull()
    })
})
