import { describe, expect, it } from 'vitest'
import {
    acordeNoTeclado,
    brancaAPartirDe,
    DEDOS_ESCALA,
    dedosDoAcorde,
    distanciaEntre,
    ehTeclaPreta,
    escalaComDedos,
    formulaDaCifra,
    inversaoMaisProxima,
    mod12,
    teclasEntre,
    TIPOS_ACORDE_TECLADO,
    TONS_MAIORES,
} from '../../../src/compartilhado/teoria'

// #region Teclas
describe('teclas', () => {
    it('uma oitava tem 7 brancas e 5 pretas, na posição certa', () => {
        const t = teclasEntre(60, 71)
        expect(t.filter((x) => !x.preta).map((x) => x.midi)).toEqual([60, 62, 64, 65, 67, 69, 71])
        expect(t.filter((x) => x.preta).map((x) => x.posicao)).toEqual([1, 2, 4, 5, 6])
    })
})
// #endregion

// #region Acordes
describe('acordes no teclado', () => {
    it.each(TIPOS_ACORDE_TECLADO)('$nome bate com a fórmula da cifra', ({ sufixo, intervalos }) => {
        const f = formulaDaCifra(`C${sufixo}`)!
        expect([...new Set([...f.obrigatorios, ...f.opcionais])].sort((a, b) => a - b)).toEqual([...intervalos])
    })

    it('inverte subindo a nota mais grave', () => {
        expect(acordeNoTeclado(0, [0, 4, 7])).toEqual([60, 64, 67])
        expect(acordeNoTeclado(0, [0, 4, 7], 1)).toEqual([64, 67, 72])
        expect(acordeNoTeclado(0, [0, 4, 7], 2)).toEqual([67, 72, 76])
        expect(acordeNoTeclado(11, [0, 3, 7, 10], 3).map(mod12)).toEqual([9, 11, 2, 6])
    })

    it('escolhe a inversão mais próxima: Dó → Fá guarda o Dó', () => {
        expect(inversaoMaisProxima(5, [0, 4, 7], [60, 64, 67])).toEqual([60, 65, 69])
        expect(distanciaEntre([60, 64, 67], [60, 65, 69])).toBe(3)
    })

    it('o desenho termina sempre em tecla branca', () => {
        expect(brancaAPartirDe(87, 1)).toBe(88)
        expect(brancaAPartirDe(84, 1)).toBe(84)
        expect(brancaAPartirDe(61, -1)).toBe(60)
    })

    it('há um dedo por nota, sem repetir', () => {
        for (const n of [3, 4])
            for (let i = 0; i < n; i++)
                for (const mao of ['direita', 'esquerda'] as const) {
                    const d = dedosDoAcorde(n, i, mao)
                    expect(new Set(d).size).toBe(n)
                    expect(d).toEqual([...d].sort((a, b) => (mao === 'direita' ? a - b : b - a)))
                }
    })
})
// #endregion

// #region Escalas
describe('dedilhado das escalas', () => {
    it.each(TONS_MAIORES)('%s: o polegar nunca cai em tecla preta', (tom) => {
        for (const mao of ['direita', 'esquerda'] as const) {
            expect(DEDOS_ESCALA[tom][mao]).toHaveLength(8)
            for (const { midi, dedo } of escalaComDedos(tom, mao))
                if (dedo === 1) expect(ehTeclaPreta(midi), `${tom} ${mao} ${midi}`).toBe(false)
        }
    })
    it.each(TONS_MAIORES)('%s: dedos vizinhos, ou passagem com o polegar', (tom) => {
        for (const mao of ['direita', 'esquerda'] as const) {
            const d = escalaComDedos(tom, mao).map((n) => n.dedo)
            const passo = mao === 'direita' ? 1 : -1
            for (let i = 1; i < d.length; i++)
                expect(d[i] === d[i - 1]! + passo || d[i] === 1 || d[i - 1] === 1, `${tom} ${mao} ${d}`).toBe(true)
        }
    })
})
// #endregion
