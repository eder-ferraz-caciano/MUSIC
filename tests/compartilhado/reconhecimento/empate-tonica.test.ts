import { describe, expect, it } from 'vitest'
import { reconhecer, verificar } from '../../../src/compartilhado/reconhecimento/modelos'

// Croma: C, D#, E, G (índices 0, 3, 4, 7)
const croma = (c: number, ds: number, e: number, g: number, as = 0) => {
    const v = new Array<number>(12).fill(0)
    v[0] = c
    v[3] = ds
    v[4] = e
    v[7] = g
    v[10] = as
    return v
}

describe('empate de mesma tônica (B5)', () => {
    it('Cm mais parecido não aprova o alvo C, mesmo com o E presente', () => {
        const c = croma(1, 0.55, 0.5, 0.8)
        expect(reconhecer(c)[0]!.nome).toBe('Cm')
        expect(verificar(c, 'C').acertou).toBe(false)
    })

    it('C7 mais parecido aprova o alvo C (contém C, E e G)', () => {
        const c = croma(1, 0, 0.8, 0.8, 0.45)
        expect(reconhecer(c)[0]!.nome).toBe('C7')
        expect(verificar(c, 'C').acertou).toBe(true)
    })
})
