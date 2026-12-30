import { describe, expect, it } from 'vitest'
import { ehTeclaPreta, mod12, TONS_MAIORES } from '../../../../src/compartilhado/teoria'
import { criarDetectorNotas } from '../../../../src/modulos/licoes/teclado/detector-notas'
import {
    montarDuasMaos,
    PROGRESSOES_TECLADO,
    sortearNota,
    vozesDuasMaos,
} from '../../../../src/modulos/licoes/teclado/teclado.regras'

describe('ache a nota', () => {
    it('não repete a anterior e respeita "só brancas"', () => {
        for (let i = 0; i < 50; i++) {
            const n = sortearNota(() => i / 50, false, 0)
            expect(n).not.toBe(0)
            expect(ehTeclaPreta(n)).toBe(false)
        }
    })
})

describe('duas mãos', () => {
    it.each(PROGRESSOES_TECLADO)('$nome: notas certas e mão direita quase parada nos 12 tons', ({ graus }) => {
        TONS_MAIORES.forEach((_, tonica) => {
            const acordes = montarDuasMaos(tonica, graus)
            acordes.forEach((a, i) => {
                const g = graus[i]!
                expect(new Set(a.direita.map(mod12))).toEqual(
                    new Set(g.intervalos.map((n) => mod12(tonica + g.raiz + n))),
                )
                expect(mod12(a.baixo)).toBe(a.raiz)
                expect(a.baixo).toBeLessThan(a.direita[0]!)
                // Cada dedo anda no máximo dois tons
                if (i)
                    a.direita.forEach((n, d) =>
                        expect(Math.abs(n - acordes[i - 1]!.direita[d]!)).toBeLessThanOrEqual(4),
                    )
            })
        })
    })
    it('pulsar ataca quatro vezes e segurar, uma', () => {
        const a = montarDuasMaos(0, PROGRESSOES_TECLADO[0]!.graus)
        expect(vozesDuasMaos(a, 'segurar')[1]).toHaveLength(4)
        expect(vozesDuasMaos(a, 'pulsar')[1]).toHaveLength(16)
        expect(vozesDuasMaos(a, 'pulsar')[0]).toHaveLength(4)
    })
})

describe('detector de notas do microfone', () => {
    /** Toca notas que caem de volume, em quadros de 16 ms. */
    const ouvir = (toques: { midi: number; ms: number }[]) => {
        const ler = criarDetectorNotas()
        const achadas: number[] = []
        let agora = 0
        for (const { midi, ms } of toques)
            for (let t = 0; t < ms; t += 16, agora += 16) {
                const pc = ler({ midi, nivel: 0.3 * Math.exp(-t / 300), agora })
                if (pc !== null) achadas.push(pc)
            }
        return achadas
    }
    it('conta cada nota uma vez, e a mesma tecla de novo', () => {
        expect(
            ouvir([
                { midi: 60, ms: 500 },
                { midi: 64, ms: 500 },
            ]),
        ).toEqual([0, 4])
        expect(
            ouvir([
                { midi: 64, ms: 500 },
                { midi: 64, ms: 500 },
            ]),
        ).toEqual([4, 4])
    })
    it('ignora leitura rápida demais', () => {
        expect(
            ouvir([
                { midi: 61, ms: 48 },
                { midi: 60, ms: 300 },
            ]),
        ).toEqual([0])
    })
})
