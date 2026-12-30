import { describe, expect, it } from 'vitest'
import {
    cordaMaisProxima,
    detectarFrequencia,
    frequenciaParaNota,
    instrucaoDaCorda,
    lerCorda,
    mediana,
    notaDaCorda,
    sentidoAfinacao,
} from '../../src/compartilhado/afinacao-mic'

// #region Sinais sintéticos
const TAXA = 44100
const senoide = (hz: number, n = 2048, amp = 0.5) => {
    const s = new Float32Array(n)
    for (let i = 0; i < n; i++) s[i] = amp * Math.sin((2 * Math.PI * hz * i) / TAXA)
    return s
}
const comCents = (hz: number, c: number) => hz * 2 ** (c / 1200)
// #endregion

// #region Detecção
describe('detectarFrequencia', () => {
    it.each([82.41, 110, 196, 329.63])('detecta %s Hz', (hz) => {
        const f = detectarFrequencia(senoide(hz, 4096), TAXA)
        expect(f).not.toBeNull()
        expect(Math.abs(1200 * Math.log2(f! / hz))).toBeLessThan(2)
    })

    it('silêncio devolve null', () => {
        expect(detectarFrequencia(new Float32Array(2048), TAXA)).toBeNull()
        expect(detectarFrequencia(senoide(110, 2048, 0.001), TAXA)).toBeNull()
    })

    it('mede desvios em cents', () => {
        const f = detectarFrequencia(senoide(comCents(110, 20), 4096), TAXA)!
        const l = frequenciaParaNota(f)
        expect(l.nota).toBe('A')
        expect(l.cents).toBeGreaterThanOrEqual(18)
        expect(l.cents).toBeLessThanOrEqual(22)
    })
})
// #endregion

// #region Conversões
describe('conversões', () => {
    it('frequência → nota/oitava/cents', () => {
        expect(frequenciaParaNota(440)).toMatchObject({ nota: 'A', oitava: 4, midi: 69, cents: 0 })
        expect(frequenciaParaNota(82.41)).toMatchObject({ nota: 'E', oitava: 2, midi: 40, cents: 0 })
        expect(frequenciaParaNota(comCents(196, -30)).cents).toBe(-30)
    })

    it('corda mais próxima e nota da corda', () => {
        expect(cordaMaisProxima(40)).toBe(6)
        expect(cordaMaisProxima(46)).toBe(5)
        expect(cordaMaisProxima(64)).toBe(1)
        expect(notaDaCorda(6)).toBe('E2')
        expect(notaDaCorda(3)).toBe('G3')
    })

    it('sentido e mediana', () => {
        expect(sentidoAfinacao(3)).toBe('afinado')
        expect(sentidoAfinacao(12)).toBe('afrouxe')
        expect(sentidoAfinacao(-12)).toBe('aperte')
        expect(mediana([3, 1, 2])).toBe(2)
        expect(mediana([1, 2, 3, 4])).toBe(2.5)
    })
})
// #endregion

// #region Conquista do afinador
describe('afinacaoConcluida', () => {
    it('só conclui com as 6 cordas afinadas no microfone ou as 6 referências ouvidas', async () => {
        const { afinacaoConcluida } = await import('../../src/compartilhado/afinacao-mic')
        const todas = new Set([1, 2, 3, 4, 5, 6] as const)
        expect(afinacaoConcluida(new Set(), new Set())).toBe(false)
        expect(afinacaoConcluida(new Set([6, 5]), new Set([1, 2, 3]))).toBe(false)
        expect(afinacaoConcluida(todas, new Set())).toBe(true)
        expect(afinacaoConcluida(new Set(), todas)).toBe(true)
    })
})
// #endregion

// #region Afinação por corda: a nota certa é a da corda, não a mais próxima
describe('lerCorda', () => {
    it.each([61.7, 78, 87.3, 92.5, 103.8, 311.1])('%s Hz não é corda afinada', (hz) => {
        expect(instrucaoDaCorda(lerCorda(hz))).not.toBe('Afinado')
    })
    it.each([82.41, 110, 146.83, 196, 246.94, 329.63])('%s Hz é corda afinada', (hz) => {
        expect(instrucaoDaCorda(lerCorda(hz))).toBe('Afinado')
    })
    it('compara com a corda escolhida e diz quanto falta', () => {
        expect(lerCorda(92.5)).toEqual({ corda: 6, cents: 200 })
        expect(instrucaoDaCorda(lerCorda(92.5))).toMatch(/^Afrouxe.*2 semitons/)
        expect(lerCorda(110, 6).corda).toBe(6)
        expect(instrucaoDaCorda(lerCorda(comCents(82.41, -20)))).toBe('Aperte')
    })
})
// #endregion
