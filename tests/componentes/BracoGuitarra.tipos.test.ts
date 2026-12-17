import { describe, expect, it } from 'vitest'
import { tonesInRange } from '../../src/compartilhado/teoria'
import { pintarTons, type EstiloNota } from '../../src/componentes/BracoGuitarra.tipos'

// #region Pintura de tons por função harmônica
describe('pintarTons', () => {
    const tons = tonesInRange(0, [0, 3, 7, 10], [8, 8]) // Cm7 na casa 8
    const raiz: EstiloNota = { matiz: 'indigo', enfase: 'raiz' }
    const terca: EstiloNota = { matiz: 'sky', enfase: 'normal' }
    const outras: EstiloNota = { matiz: 'zinc', enfase: 'normal' }
    const setima: EstiloNota = { matiz: 'amber', enfase: 'especial' }

    it('aplica sobrescrita, raiz, terça e demais', () => {
        const notas = pintarTons(tons, { raiz, terca, outras, especiais: [{ interval: 10, estilo: setima }] })
        const porNome = Object.fromEntries(notas.map((n) => [n.label, n.matiz]))
        expect(porNome).toMatchObject({ C: 'indigo', 'D#': 'sky', G: 'zinc', 'A#': 'amber' })
        expect(notas.find((n) => n.label === 'C')!.enfase).toBe('raiz')
    })

    it('sem estilo de terça, a terça usa o estilo neutro', () => {
        const notas = pintarTons(tons, { raiz, outras })
        expect(notas.find((n) => n.label === 'D#')!.matiz).toBe('zinc')
    })

    it('preserva posição e rótulo', () => {
        const [n] = pintarTons(tons, { raiz, outras })
        expect(n).toMatchObject({ string: expect.any(Number), fret: 8, label: expect.any(String) })
    })
})
// #endregion
