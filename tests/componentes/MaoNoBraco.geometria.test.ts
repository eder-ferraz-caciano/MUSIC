import { describe, expect, it } from 'vitest'
import { casaY, cordaX, desenharMao, LARGURA, VAO_NOS } from '../../src/componentes/MaoNoBraco.geometria'
import { chordById } from '../../src/modulos/dicionario/dados/acordes'

const cruzam = (a: { base: { y: number }; ponta: { y: number } }, b: typeof a) =>
    Math.sign(a.base.y - b.base.y) !== Math.sign(a.ponta.y - b.ponta.y) && a.ponta.y !== b.ponta.y

describe('mão no braço (vertical, como o diagrama)', () => {
    it('quatro dedos sempre; só os que tocam chegam à corda certa', () => {
        const em = desenharMao(chordById['Em']!)
        expect(em.dedos).toHaveLength(4)
        expect(em.dedos.filter((d) => d.toca).map((d) => d.dedo)).toEqual([2, 3])
        expect(em.dedos[1]!.ponta).toEqual({ x: cordaX(5), y: casaY(2, 1) })
    })
    it('no G os nós seguem a ordem dos dedos e não cruzam pelos nós', () => {
        const g = desenharMao(chordById['G']!).dedos
        for (let i = 1; i < 4; i++) expect(g[i]!.base.y).toBeGreaterThan(g[i - 1]!.base.y)
        expect(cruzam(g[1]!, g[2]!)).toBe(false)
    })
    it('dedos na mesma casa ficam separados (pontas e nós diferentes)', () => {
        const a = desenharMao(chordById['A']!).dedos.filter((d) => d.toca)
        expect(new Set(a.map((d) => d.ponta.x)).size).toBe(a.length)
        expect(new Set(a.map((d) => d.base.y)).size).toBe(a.length)
    })
    it('canhoto espelha na horizontal', () => {
        const d = desenharMao(chordById['C']!).dedos[0]!
        const e = desenharMao(chordById['C']!, true).dedos[0]!
        expect(e.ponta.x).toBe(LARGURA - d.ponta.x)
        expect(e.ponta.y).toBe(d.ponta.y)
    })
    it('no G5 os dedos 3 e 4 ficam separados (nós com vão mínimo)', () => {
        const g5 = desenharMao(chordById['G5']!).dedos
        expect(g5[3]!.base.y - g5[2]!.base.y).toBeGreaterThanOrEqual(VAO_NOS)
    })
})
