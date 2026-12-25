import { describe, expect, it } from 'vitest'
import { buildScalesForRoot, scaleTemplateKeys } from '../../../src/modulos/licoes/escalas/escalas.dados'

// #region Shapes das escalas em todos os tons

const TONS = Array.from({ length: 12 }, (_, i) => i)
const casaDoRotulo = (nome: string): number =>
    nome.includes('Posição aberta') ? 0 : Number(/Casa (\d+)/.exec(nome)?.[1])

describe('shapes das pentatônicas', () => {
    for (const chave of ['major_pentatonic', 'minor_pentatonic']) {
        it(`${chave}: 5 shapes de 12 notas, 2 por corda, rótulo na casa da nota mais grave`, () => {
            for (const tom of TONS) {
                const escala = buildScalesForRoot(tom)[chave]!
                expect(escala.shapes, `${chave} tom ${tom}`).toHaveLength(5)
                const posicoes = new Set<number>()
                for (const s of escala.shapes) {
                    const rotulo = `${chave} tom ${tom} ${s.name}`
                    expect(s.notes, rotulo).toHaveLength(12)
                    for (let corda = 1; corda <= 6; corda++) {
                        expect(s.notes.filter((n) => n.string === corda).length, rotulo).toBe(2)
                    }
                    const menor = Math.min(...s.notes.map((n) => n.fret))
                    expect(casaDoRotulo(s.name), rotulo).toBe(menor)
                    expect(
                        s.notes.some((n) => n.enfase === 'raiz'),
                        rotulo,
                    ).toBe(true)
                    posicoes.add(menor % 12)
                }
                expect(posicoes.size, `${chave} tom ${tom}: posições repetidas`).toBe(5)
            }
        })
    }

    it('Dó maior pentatônica: Shape 1 nas casas 7 a 10', () => {
        const s = buildScalesForRoot(0).major_pentatonic!.shapes[0]!
        expect(casaDoRotulo(s.name)).toBe(7)
        expect(Math.max(...s.notes.map((n) => n.fret))).toBe(10)
    })
})

describe('escalas de 6+ notas: 3 notas por corda', () => {
    const chaves = ['major', 'dorian', 'mixolydian', 'phrygian', 'lydian', 'minor', 'harmonic_minor', 'melodic_minor']
    it('um shape por grau, 18 notas, 3 por corda, casas dentro do braço', () => {
        for (const tom of TONS) {
            for (const chave of chaves) {
                const shapes = buildScalesForRoot(tom)[chave]!.shapes
                expect(shapes, `${chave} tom ${tom}`).toHaveLength(7)
                for (const s of shapes) {
                    const rotulo = `${chave} tom ${tom} ${s.name}`
                    expect(s.notes, rotulo).toHaveLength(18)
                    for (let corda = 1; corda <= 6; corda++) {
                        const casas = s.notes.filter((n) => n.string === corda).map((n) => n.fret)
                        expect(casas, rotulo).toHaveLength(3)
                        expect(
                            [...casas].sort((a, b) => a - b),
                            rotulo,
                        ).toEqual(casas)
                    }
                    expect(Math.min(...s.notes.map((n) => n.fret)), rotulo).toBeGreaterThanOrEqual(0)
                    expect(Math.max(...s.notes.map((n) => n.fret)), rotulo).toBeLessThanOrEqual(20)
                }
            }
        }
    })

    it('Dó maior, Shape 1: começa no Dó da 6ª corda (casa 8) e só tem notas da escala', () => {
        const s = buildScalesForRoot(0).major!.shapes[0]!
        const sexta = s.notes.filter((n) => n.string === 6).map((n) => n.fret)
        expect(sexta).toEqual([8, 10, 12])
        const naturais = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B'])
        for (const n of s.notes) expect(naturais.has(n.label), n.label).toBe(true)
    })
})

describe('posição mais baixa tocável', () => {
    it('nenhum shape começa na casa 12 ou acima (o mesmo desenho existe uma oitava abaixo)', () => {
        for (const tom of TONS) {
            const escalas = buildScalesForRoot(tom)
            for (const chave of scaleTemplateKeys) {
                for (const s of escalas[chave]!.shapes) {
                    const menor = Math.min(...s.notes.map((n) => n.fret))
                    expect(menor, `${chave} tom ${tom} ${s.name}`).toBeLessThan(12)
                }
            }
        }
    })

    it('Dó: Shape 4 da pentatônica menor desce para a casa 3; Mi: Shape 1 é "Posição aberta"', () => {
        const s4 = buildScalesForRoot(0).minor_pentatonic!.shapes[3]!
        expect(casaDoRotulo(s4.name)).toBe(3)
        expect(buildScalesForRoot(4).minor_pentatonic!.shapes[0]!.name).toBe('Shape 1 (Posição aberta)')
    })
})

describe('todas as escalas', () => {
    it('nenhum shape repete a posição de outro e o rótulo bate com a nota mais grave', () => {
        for (const tom of TONS) {
            const escalas = buildScalesForRoot(tom)
            for (const chave of scaleTemplateKeys) {
                const shapes = escalas[chave]!.shapes
                const posicoes = shapes.map((s) => Math.min(...s.notes.map((n) => n.fret)) % 12)
                expect(new Set(posicoes).size, `${chave} tom ${tom}`).toBe(shapes.length)
                for (const s of shapes) {
                    expect(casaDoRotulo(s.name), `${chave} tom ${tom} ${s.name}`).toBe(
                        Math.min(...s.notes.map((n) => n.fret)),
                    )
                }
            }
        }
    })
})

// #endregion
