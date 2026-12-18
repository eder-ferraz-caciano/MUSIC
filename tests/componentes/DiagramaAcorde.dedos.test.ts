import { describe, expect, it } from 'vitest'
import { ordemDosDedos } from '../../src/componentes/DiagramaAcorde.dedos'
import { chordDictionary } from '../../src/modulos/dicionario/dados/acordes'

const acorde = (id: string) => chordDictionary.find((c) => c.id === id)!
const resumo = (id: string) =>
    ordemDosDedos(acorde(id)).map((p) => ({
        dedo: p.dedo,
        pestana: p.pestana,
        posicoes: p.posicoes.map((x) => `${x.string}/${x.fret}`),
    }))

describe('ordemDosDedos', () => {
    it('C: dedo 1 na 2ª corda, 2 na 4ª, 3 na 5ª', () => {
        expect(resumo('C')).toEqual([
            { dedo: 1, pestana: false, posicoes: ['2/1'] },
            { dedo: 2, pestana: false, posicoes: ['4/2'] },
            { dedo: 3, pestana: false, posicoes: ['5/3'] },
        ])
    })
    it('F: pestana com o dedo 1 primeiro', () => {
        const passos = resumo('F')
        expect(passos[0]).toEqual({ dedo: 1, pestana: true, posicoes: ['6/1', '2/1', '1/1'] })
        expect(passos.map((p) => p.dedo)).toEqual([1, 2, 3, 4])
    })
    it('toda posição pressionada aparece exatamente uma vez', () => {
        for (const c of chordDictionary) {
            const nos = ordemDosDedos(c).flatMap((p) => p.posicoes)
            expect(nos.length, c.id).toBe(c.positions.filter((p) => p.fret > 0).length)
            expect(new Set(nos).size, c.id).toBe(nos.length)
        }
    })
    it('posições sem dedo vêm por último, da grave à aguda', () => {
        const c = { ...acorde('C'), positions: acorde('C').positions.map((p) => ({ ...p, finger: undefined })) }
        expect(ordemDosDedos(c).map((p) => p.posicoes[0].string)).toEqual([5, 4, 2])
    })
})
