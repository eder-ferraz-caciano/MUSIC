import { describe, expect, it } from 'vitest'
import { acordeNaGuitarra, musicaNoInstrumento } from '../../../src/modulos/musicas/musicas.instrumento'
import { musicaPorId } from '../../../src/modulos/musicas/musicas.dados'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'

describe('música no instrumento', () => {
    const m = musicaPorId('primeiros-passos')!
    it('violão mantém os acordes abertos', () => {
        expect(musicaNoInstrumento(m, 'violao')).toBe(m)
    })
    it('guitarra troca Em e G por E5 e G5 na cifra e na lista', () => {
        const g = musicaNoInstrumento(m, 'guitarra')
        expect(g.acordes).toEqual(['E5', 'G5'])
        const cifra = g.secoes.flatMap((s) => s.linhas.flatMap((l) => l.compassos.map((c) => c.acorde)))
        expect(cifra.every((a) => a === 'E5' || a === 'G5')).toBe(true)
    })
    it('todo acorde do repertório tem power chord no dicionário', () => {
        for (const a of ['Em', 'Am', 'G', 'C', 'D', 'E', 'A', 'Dm'] as const)
            expect(chordById[acordeNaGuitarra(a)]).toBeDefined()
    })
    it('na guitarra a letra não fala de violão nem de Mi menor', () => {
        const letra = musicaNoInstrumento(m, 'guitarra')
            .secoes.flatMap((s) => s.linhas.flatMap((l) => l.compassos.map((c) => c.letra ?? '')))
            .join(' ')
        expect(letra).not.toMatch(/violão|Mi menor/)
        expect(letra).toContain('minha guitarra')
        expect(letra).not.toContain('sozinho')
    })
})
