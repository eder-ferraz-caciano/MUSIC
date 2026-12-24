import { describe, expect, it } from 'vitest'
import { passoDoMetronomo } from '../../src/compartilhado/metronomo-calculo'
import { useGolpeDoMetronomo, type OuvinteGolpe, type RelogioMetronomo } from '../../src/compartilhado/metronomo'

describe('passo do metrônomo em colcheias', () => {
    it('4/4: 8 golpes por compasso, tempo nas colcheias pares', () => {
        expect(passoDoMetronomo(0, '4/4')).toEqual({ golpe: 0, tempo: 0, compasso: 0, ehTempo: true })
        expect(passoDoMetronomo(3, '4/4')).toEqual({ golpe: 3, tempo: 1, compasso: 0, ehTempo: false })
        expect(passoDoMetronomo(9, '4/4')).toEqual({ golpe: 1, tempo: 0, compasso: 1, ehTempo: false })
    })

    it('N colcheias geram N/2 tempos', () => {
        const tempos = Array.from({ length: 24 }, (_, i) => passoDoMetronomo(i, '3/4')).filter((p) => p.ehTempo)
        expect(tempos.map((p) => p.tempo)).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2])
    })
})

describe('useGolpeDoMetronomo (sincronia da batida)', () => {
    it('o golpe só muda quando o desenho agendado no horário do áudio roda', () => {
        let ouvinte: OuvinteGolpe | null = null
        const desenhos: { fn: () => void; hora: number }[] = []
        const falso: RelogioMetronomo = {
            aoTempo: () => () => {},
            aoGolpe: (cb) => ((ouvinte = cb), () => (ouvinte = null)),
            agendarVisual: (fn, hora) => desenhos.push({ fn, hora }),
        }
        const golpe = useGolpeDoMetronomo(falso)
        expect(golpe.value).toBe(-1)
        ouvinte!(3, 1.25)
        expect(golpe.value).toBe(-1)
        expect(desenhos[0]!.hora).toBe(1.25)
        desenhos[0]!.fn()
        expect(golpe.value).toBe(3)
    })
})
