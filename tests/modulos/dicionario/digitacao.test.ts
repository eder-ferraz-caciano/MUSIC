import { describe, expect, it } from 'vitest'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'

describe('digitação dos acordes', () => {
    it('dedo de número maior nunca fica numa casa anterior à de um dedo menor', () => {
        const trocados = chordDictionary.filter((c) =>
            c.positions.some((a) =>
                c.positions.some((b) => a.finger && b.finger && a.fret > 0 && b.fret > a.fret && b.finger < a.finger),
            ),
        )
        // Gmaj9 aberto: o mínimo na 3ª corda evita abafar as soltas (forma usual)
        expect(trocados.map((c) => c.id)).toEqual(['Gmaj9'])
    })
})
