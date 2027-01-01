import { beforeEach, describe, expect, it, vi } from 'vitest'

// #region Tone falso: o carregamento espera `chegar()`, e o Loop entrega o callback ao teste
let chegar: () => void = () => {}
let tique: ((hora: number) => void) | null = null
const transporte = { bpm: { value: 0 }, start: vi.fn(), stop: vi.fn() }
const soou: string[] = []
class Synth {
    toDestination() {
        return this
    }
    triggerAttackRelease(nota: string) {
        soou.push(nota)
    }
}
const Tone = {
    start: () => Promise.resolve(),
    immediate: () => 0,
    now: () => 0,
    getTransport: () => transporte,
    MembraneSynth: Synth,
    Synth,
    Loop: class {
        constructor(cb: (hora: number) => void) {
            tique = cb
        }
        start() {
            return this
        }
        dispose() {
            tique = null
        }
    },
}
vi.mock('../../src/compartilhado/tone-carregador', () => ({
    carregarTone: () => new Promise((r) => (chegar = () => r(Tone))),
    protegerSaida: () => {},
}))
// #endregion

const novo = async () => (await import('../../src/compartilhado/metronomo')).metronomo

beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    soou.length = 0
    tique = null
})

describe('metrônomo: ligar e desligar', () => {
    it('parar enquanto o áudio carrega: não começa depois (o aluno já saiu da tela)', async () => {
        const m = await novo()
        const ligando = m.iniciar()
        m.parar()
        chegar()
        await ligando
        expect(m.tocando.value).toBe(false)
        expect(transporte.start).not.toHaveBeenCalled()
    })

    it('parar e tocar de novo durante o carregamento: só o último pedido liga', async () => {
        const m = await novo()
        const primeiro = m.iniciar()
        const chegarPrimeiro = chegar
        m.parar()
        const segundo = m.iniciar()
        chegarPrimeiro()
        chegar()
        await Promise.all([primeiro, segundo])
        expect(m.tocando.value).toBe(true)
        expect(transporte.start).toHaveBeenCalledTimes(1)
    })

    it('clique desligado cala também as colcheias', async () => {
        const m = await novo()
        m.definirSubdivisao(true)
        const ligando = m.iniciar()
        chegar()
        await ligando
        tique!(0)
        tique!(0.5)
        expect(soou).toEqual(['G5', 'C6'])
        m.definirClique(false)
        tique!(1)
        tique!(1.5)
        expect(soou).toHaveLength(2)
    })
})
