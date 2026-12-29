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

    it('um dedo não aperta duas casas nem cala corda solta entre as que ele prende', () => {
        const impossiveis = chordDictionary.filter((c) =>
            c.positions.some((a) =>
                c.positions.some((b) => {
                    if (!a.finger || a.finger !== b.finger || a.string <= b.string) return false
                    const calaSolta = c.positions.some(
                        (s) => s.fret === 0 && s.string < a.string && s.string > b.string,
                    )
                    return a.fret !== b.fret || calaSolta
                }),
            ),
        )
        expect(impossiveis.map((c) => c.id)).toEqual([])
    })
})
