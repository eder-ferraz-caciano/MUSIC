import { beforeEach, describe, expect, it, vi } from 'vitest'

// #region Tone falso: Sampler que falha ou carrega conforme o teste

let falhar = false
/** Só as gravações locais falham (o FluidR3 de reserva carrega). */
let falharLocal = false
/** Rede lenta: os pedidos ficam pendentes até `liberar()`. */
let lento = false
const pendentes: Array<() => void> = []
const liberar = () => pendentes.splice(0).forEach((r) => r())
const bases: string[] = []
/** URLs de gravações locais pedidas (uma por arquivo). */
const pedidos: string[] = []
const ataques: unknown[][] = []

class No {
    wet = { value: 0 }
    volume = { value: 0 }
    chain() {
        return this
    }
    connect() {
        return this
    }
}
class SamplerFalso extends No {
    constructor(o: { baseUrl?: string; onload?: () => void; onerror?: (e: Error) => void }) {
        super()
        // Sem baseUrl = montado de buffers já baixados (não pede nada à rede)
        if (!o.baseUrl) return
        bases.push(o.baseUrl)
        queueMicrotask(() => (falhar ? o.onerror?.(new Error('offline')) : o.onload?.()))
    }
    add() {
        return this
    }
    dispose() {
        return this
    }
    triggerAttack(...args: unknown[]) {
        ataques.push(args)
    }
}
const ToneFalso = {
    start: () => Promise.resolve(),
    getDestination: () => ({}),
    Distortion: No,
    Compressor: No,
    Freeverb: No,
    Volume: No,
    Sampler: SamplerFalso,
    ToneAudioBuffer: {
        fromUrl: (url: string) => {
            pedidos.push(url)
            if (lento) return new Promise((r) => pendentes.push(() => r({})))
            return falhar || falharLocal ? Promise.reject(new Error('offline')) : Promise.resolve({})
        },
    },
}
let toneFalha = false
vi.mock('../../src/compartilhado/tone-carregador', () => ({
    carregarTone: () => (toneFalha ? Promise.reject(new Error('offline')) : Promise.resolve(ToneFalso)),
}))

// #endregion

beforeEach(() => {
    vi.resetModules()
    ataques.length = 0
    bases.length = 0
    pedidos.length = 0
    falharLocal = false
    lento = false
    pendentes.length = 0
})

describe('audio: som disponível e acorde agendado', () => {
    it('samples carregados: pronto, e o acorde vai com a hora do metrônomo', async () => {
        falhar = false
        const { audio } = await import('../../src/compartilhado/audio')
        expect(audio.estadoSom.value).toBe('ocioso')
        await audio.iniciar()
        expect(audio.somDisponivel.value).toBe(true)
        audio.tocarAcorde(['E2', 'B2'], 3.5)
        expect(ataques).toEqual([[['E2', 'B2'], 3.5]])
    })

    it('falha ao baixar (offline): indisponível e sem tocar', async () => {
        falhar = true
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        expect(audio.estadoSom.value).toBe('indisponivel')
        expect(audio.somDisponivel.value).toBe(false)
        audio.tocarNota('E2')
        expect(ataques).toHaveLength(0)
    })

    it('gravações locais primeiro, cada arquivo pedido uma vez; se falharem, FluidR3 com aviso', async () => {
        falhar = false
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        await new Promise((r) => setTimeout(r, 0))
        expect(pedidos[0]).toContain('samples/steel/')
        expect(new Set(pedidos).size).toBe(pedidos.length)
        expect(bases).toHaveLength(0)
        expect(audio.naReserva.value).toBe(false)
        vi.resetModules()
        bases.length = 0
        falharLocal = true
        const mod = await import('../../src/compartilhado/audio')
        await mod.audio.iniciar()
        expect(bases[0]).toContain('gleitz')
        expect(mod.audio.somDisponivel.value).toBe(true)
        expect(mod.audio.naReserva.value).toBe(true)
    })

    it('limpa e distorcida dividem a pasta: trocar não baixa de novo', async () => {
        falhar = false
        const { audio } = await import('../../src/compartilhado/audio')
        audio.definirTimbre('electric')
        await audio.iniciar()
        await new Promise((r) => setTimeout(r, 0))
        const antes = pedidos.length
        audio.definirTimbre('dist')
        await audio.iniciar()
        await new Promise((r) => setTimeout(r, 0))
        expect(pedidos.length).toBe(antes)
    })

    it('motor de áudio não carrega (offline sem cache): indisponível, sem erro', async () => {
        toneFalha = true
        const { audio } = await import('../../src/compartilhado/audio')
        await expect(audio.iniciar()).resolves.toBeUndefined()
        expect(audio.somDisponivel.value).toBe(false)
        toneFalha = false
    })

    it('nomes antigos continuam funcionando', async () => {
        falhar = false
        const mod = await import('../../src/compartilhado/audio')
        await mod.audio.init()
        mod.audio.playNote('A2')
        expect(ataques).toHaveLength(1)
        expect(mod.PRESET_KEYS).toBe(mod.TIMBRES)
        expect(mod.audio.loading.value).toBe(false)
    })

    it('rede lenta além do limite: segue carregando (sem indisponível) e fica pronto ao chegar', async () => {
        vi.useFakeTimers()
        falhar = false
        lento = true
        const { audio } = await import('../../src/compartilhado/audio')
        const inicio = audio.iniciar()
        await vi.advanceTimersByTimeAsync(9000)
        await inicio
        expect(audio.estadoSom.value).toBe('carregando')
        liberar()
        await vi.advanceTimersByTimeAsync(0)
        expect(audio.estadoSom.value).toBe('pronto')
        vi.useRealTimers()
    })

    it('falha total, gravações e som básico: indisponível', async () => {
        falhar = true
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        expect(pedidos.length).toBeGreaterThan(0)
        expect(bases.some((b) => b.includes('FluidR3'))).toBe(true)
        expect(audio.estadoSom.value).toBe('indisponivel')
        expect(audio.naReserva.value).toBe(false)
    })
})
