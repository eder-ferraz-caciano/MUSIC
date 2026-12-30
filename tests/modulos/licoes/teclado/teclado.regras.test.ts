import { describe, expect, it } from 'vitest'
import { ehTeclaPreta, mod12, TONS_MAIORES } from '../../../../src/compartilhado/teoria'
import { criarDetectorNotas } from '../../../../src/modulos/licoes/teclado/detector-notas'
import { duracaoEmTempos } from '../../../../src/compartilhado/melodias/linha-do-tempo'
import {
    LEVADAS,
    montarDuasMaos,
    PROGRESSOES_TECLADO,
    nomearNoModo,
    vozesDuasMaos,
} from '../../../../src/modulos/licoes/teclado/duas-maos.regras'
import { sortearNota } from '../../../../src/modulos/licoes/teclado/teclado.regras'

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
                // Cada dedo anda no máximo uma quarta
                if (i)
                    a.direita.forEach((n, d) =>
                        expect(Math.abs(n - acordes[i - 1]!.direita[d]!)).toBeLessThanOrEqual(5),
                    )
            })
        })
    })
    it.each(LEVADAS)('$rotulo: toda voz fecha o compasso e o baixo entra no 1', (l) => {
        const a = montarDuasMaos(0, PROGRESSOES_TECLADO[0]!.graus)
        const vozes = vozesDuasMaos(a, l)
        expect(vozes).toHaveLength(4)
        for (const v of vozes) expect(duracaoEmTempos(v)).toBe(4 * l.compasso)
        // A tela descobre o acorde da vez pela posição do baixo
        expect(vozes[0]).toHaveLength(4 * l.baixo.length)
        a.forEach((acorde, i) => expect(vozes[0]![i * l.baixo.length]!.midi).toBe(acorde.baixo))
    })
    it('baixo e mão direita juntos dão o acorde inteiro, mesmo sem a fundamental na direita', () => {
        const ESPERADO: Record<string, number[]> = {
            add9: [0, 2, 4, 7],
            m7: [0, 3, 7, 10],
            '7': [0, 4, 7, 10],
            sus4: [0, 5, 7],
        }
        for (const p of PROGRESSOES_TECLADO)
            for (const a of montarDuasMaos(5, p.graus))
                if (ESPERADO[a.sufixo])
                    expect(new Set([a.baixo, ...a.direita].map((m) => mod12(m - a.raiz)))).toEqual(
                        new Set(ESPERADO[a.sufixo]),
                    )
    })
    it('tom menor usa a grafia do relativo maior', () => {
        const cifras = (t: number, id: string) =>
            montarDuasMaos(t, PROGRESSOES_TECLADO.find((p) => p.id === id)!.graus).map(
                (a) => nomearNoModo(t, 'menor')(a.raiz) + a.sufixo,
            )
        expect(cifras(9, 'menor-banda')).toEqual(['Am', 'F', 'C', 'G'])
        expect(cifras(0, 'menor-cadencia')).toEqual(['Cm', 'Fm', 'G7', 'Cm'])
        const setima = (t: number) => nomearNoModo(t, 'menor')(mod12(t + 11))
        expect([9, 4, 2, 0, 6].map(setima)).toEqual(['G#', 'D#', 'C#', 'B', 'E#'])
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
