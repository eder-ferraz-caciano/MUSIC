import { describe, expect, it } from 'vitest'
import { descreverDigitacao } from '../../src/componentes/digitacao'
import { chordDictionary, chordById } from '../../src/modulos/dicionario/dados/acordes'

describe('digitação em texto para leitor de tela', () => {
    it('diz o que fazer em cada corda, da mais grave à mais fina', () => {
        expect(descreverDigitacao(chordById.C!)).toBe(
            '6ª corda: não toca; 5ª corda: casa 3, dedo 3; 4ª corda: casa 2, dedo 2; 3ª corda: solta; 2ª corda: casa 1, dedo 1; 1ª corda: solta.',
        )
    })
    it('começa pela pestana quando existe', () => {
        const comPestana = chordDictionary.find((c) => c.barre)!
        expect(descreverDigitacao(comPestana)).toMatch(/^Pestana na casa \d+, da \dª à 1ª corda\. 6ª corda/)
    })
    it('todo acorde do Dicionário cita as 6 cordas', () => {
        for (const c of chordDictionary) expect(descreverDigitacao(c).match(/ª corda: /g), c.id).toHaveLength(6)
    })
})
