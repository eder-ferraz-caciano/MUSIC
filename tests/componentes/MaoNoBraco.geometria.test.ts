import { describe, expect, it } from 'vitest'
import { casaX, cordaY, desenharMao } from '../../src/componentes/MaoNoBraco.geometria'
import { chordById } from '../../src/modulos/dicionario/dados/acordes'

describe('mão no braço', () => {
    it('um dedo por posição pressionada, ponta na casa e corda certas', () => {
        const em = desenharMao(chordById['Em']!)
        expect(em.dedos.map((d) => d.dedo)).toEqual([2, 3])
        const dois = em.dedos.find((d) => d.dedo === 2)!
        expect(dois.ponta).toEqual({ x: casaX(2, 1), y: cordaY(5) })
    })
    it('dedos chegam por baixo do braço (base abaixo da 1ª corda)', () => {
        for (const d of desenharMao(chordById['C']!).dedos) expect(d.base.y).toBeGreaterThan(cordaY(1))
    })
    it('pestana conta o dedo uma vez só', () => {
        const f = Object.values(chordById).find((c) => c.barre && c.positions.filter((p) => p.finger === 1).length > 1)
        if (!f) return
        expect(desenharMao(f).dedos.filter((d) => d.dedo === 1)).toHaveLength(1)
    })
})
