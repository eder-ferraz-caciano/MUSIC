import { beforeEach, describe, expect, it, vi } from 'vitest'

// #region Tone falso: Sampler que falha ou carrega conforme o teste

let falhar = false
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
    constructor(o: { onload: () => void; onerror: (e: Error) => void }) {
        super()
        queueMicrotask(() => (falhar ? o.onerror(new Error('offline')) : o.onload()))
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
}
let toneFalha = false
vi.mock('../../src/compartilhado/tone-carregador', () => ({
    carregarTone: () => (toneFalha ? Promise.reject(new Error('offline')) : Promise.resolve(ToneFalso)),
}))

// #endregion

beforeEach(() => {
    vi.resetModules()
    ataques.length = 0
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
})
