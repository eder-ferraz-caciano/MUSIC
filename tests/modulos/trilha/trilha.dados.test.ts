import { describe, expect, it } from 'vitest'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { BATIDAS } from '../../../src/compartilhado/batidas'
import { diaDaTrilha, idPasso, TRILHA, xpDoDia } from '../../../src/modulos/trilha/trilha.dados'

// #region Integridade da trilha
describe('dados da trilha', () => {
    it('tem 7 dias em ordem, de 5 a 10 minutos', () => {
        expect(TRILHA.map((d) => d.dia)).toEqual([1, 2, 3, 4, 5, 6, 7])
        for (const d of TRILHA) {
            expect(d.minutos).toBeGreaterThanOrEqual(5)
            expect(d.minutos).toBeLessThanOrEqual(10)
            expect(xpDoDia(d)).toBeGreaterThan(0)
        }
    })

    it('referencia acordes e batidas existentes', () => {
        for (const d of TRILHA)
            for (const p of d.passos) {
                if (p.tipo === 'acorde') expect(chordById[p.acorde]).toBeTruthy()
                if (p.tipo === 'troca') expect(chordById[p.de] && chordById[p.para]).toBeTruthy()
                if (p.tipo === 'batida') {
                    expect(BATIDAS[p.batida]).toBeTruthy()
                    for (const a of p.acordes) expect(chordById[a]).toBeTruthy()
                }
            }
    })

    it('termina na primeira música e segue a ordem do VISAO-2 (Em/Am/E → D/A → G/C)', () => {
        expect(diaDaTrilha(7)?.passos.some((p) => p.tipo === 'musica' && p.rota === '/musicas/primeiros-passos')).toBe(
            true,
        )
        const acordes = (dia: number) =>
            diaDaTrilha(dia)!.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : []))
        expect(acordes(2)).toEqual(['Em', 'Am', 'E'])
        expect(acordes(3)).toEqual(['D', 'A'])
        expect(acordes(4)).toEqual(['G', 'C'])
        expect(diaDaTrilha(4)?.passos.some((p) => p.tipo === 'troca' && p.de === 'G' && p.para === 'C')).toBe(true)
        // Dias 5 e 6 têm ritmo medido, não só autoavaliação
        expect(diaDaTrilha(5)?.passos.some((p) => p.tipo === 'ritmo')).toBe(true)
        expect(diaDaTrilha(6)?.passos.some((p) => p.tipo === 'ritmo')).toBe(true)
        expect(idPasso(3, 2)).toBe('d3-2')
        expect(diaDaTrilha(8)).toBeUndefined()
    })
})
// #endregion
