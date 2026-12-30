import { describe, expect, it } from 'vitest'
import { nomeDuplo, notarAcordes } from '../../../src/compartilhado/preferencias'
import { chordDefinitions, openChordDefinitions } from '../../../src/modulos/licoes/acordes/acordes.dados'
import { rotuloDoTom } from '../../../src/modulos/licoes/escalas/escalas.dados'

describe('lições na notação do aluno', () => {
    it('tons e notas', () => {
        expect(nomeDuplo('C', 'letras')).toBe('C (Dó)')
        expect(rotuloDoTom(9, 'solfejo')).toBe('Lá (A)')
        expect(rotuloDoTom(1, 'letras')).toBe('C♯ / D♭')
        expect(rotuloDoTom(1, 'solfejo')).toBe('Dó♯ / Ré♭')
    })

    it('em Dó Ré Mi nenhum texto de acorde sobra com letra entre parênteses', () => {
        const textos = [
            ...Object.values(openChordDefinitions).flatMap((d) => [d.name, d.tip]),
            ...Object.values(chordDefinitions).flatMap((d) => [d.name, ...d.shapes.map((s) => s.name)]),
        ].map((t) => notarAcordes(t, 'solfejo'))
        expect(textos.filter((t) => /\([A-G](?!asa|ó|á)|[{}]/.test(t))).toEqual([])
    })
})
