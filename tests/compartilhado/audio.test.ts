import { beforeEach, describe, expect, it, vi } from 'vitest'

// #region Tone falso: Sampler que falha ou carrega conforme o teste

let falhar = false
/** Só o Opus (.webm) falha: o navegador diz que toca, mas não decodifica. */
let falharWebm = false
/** Rede lenta: os pedidos ficam pendentes até `liberar()`. */
let lento = false
const pendentes: Array<() => void> = []
const liberar = () => pendentes.splice(0).forEach((r) => r())
const bases: string[] = []
/** URLs de gravações locais pedidas (uma por arquivo). */
const pedidos: string[] = []
const ataques: unknown[][] = []
const solturas: unknown[][] = []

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
    triggerAttackRelease(...args: unknown[]) {
        ataques.push(args)
    }
    triggerRelease(...args: unknown[]) {
        solturas.push(args)
    }
    releaseAll() {
        solturas.push(['tudo'])
    }
}
/** Buffer falso: 48 kHz, um canal; guarda a taxa com que ficou depois da correção de afinação. */
interface AudioFalso {
    numberOfChannels: number
    length: number
    sampleRate: number
    getChannelData: () => Float32Array
    copyToChannel: () => void
}
const audioFalso = (sampleRate: number): AudioFalso => ({
    numberOfChannels: 1,
    length: 4,
    sampleRate,
    getChannelData: () => new Float32Array(4),
    copyToChannel: () => undefined,
})
/** Taxa final de cada arquivo baixado. */
const taxas = new Map<string, number>()
const bufferFalso = (url: string) => {
    let atual = audioFalso(48000)
    taxas.set(url, atual.sampleRate)
    const b = {
        get: () => atual,
        set: (novo: AudioFalso) => {
            atual = novo
            taxas.set(url, novo.sampleRate)
            return b
        },
    }
    return b
}
const ToneFalso = {
    getContext: () => ({ createBuffer: (_canais: number, _tamanho: number, taxa: number) => audioFalso(taxa) }),
    start: () => Promise.resolve(),
    getDestination: () => ({}),
    Distortion: No,
    Compressor: No,
    Freeverb: No,
    Volume: No,
    Filter: No,
    Sampler: SamplerFalso,
    ToneAudioBuffer: {
        fromUrl: (url: string) => {
            pedidos.push(url)
            if (lento) return new Promise((r) => pendentes.push(() => r(bufferFalso(url))))
            return falhar || (falharWebm && url.endsWith('.webm'))
                ? Promise.reject(new Error('offline'))
                : Promise.resolve(bufferFalso(url))
        },
    },
}
let toneFalha = false
/** Chamadas ao limitador da saída geral. */
const protecoes: unknown[] = []
vi.mock('../../src/compartilhado/tone-carregador', () => ({
    carregarTone: () => (toneFalha ? Promise.reject(new Error('offline')) : Promise.resolve(ToneFalso)),
    protegerSaida: (...args: unknown[]) => protecoes.push(args),
}))

// #endregion

beforeEach(() => {
    vi.resetModules()
    ataques.length = 0
    solturas.length = 0
    bases.length = 0
    pedidos.length = 0
    falhar = false
    falharWebm = false
    vi.unstubAllGlobals()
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

    it('o limitador da saída entra já no primeiro som (o volume não cai quando o metrônomo liga)', async () => {
        protecoes.length = 0
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        expect(protecoes).toHaveLength(1)
    })

    it('golpe abafado cala o que soava e corta as notas logo', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        audio.tocarAbafado(['E2', 'B2'])
        expect(solturas).toEqual([['tudo']])
        expect(ataques).toHaveLength(1)
        expect(ataques[0]![0]).toEqual(['E2', 'B2'])
        expect(ataques[0]![1]).toBeLessThan(0.2)
    })

    it('gravação desafinada é corrigida ao baixar; a do piano fica como veio', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        // Mi do violão de aço gravado 15 cents abaixo: lido mais depressa
        const e4 = [...taxas].find(([url]) => url.includes('steel/E4'))![1]
        expect(1200 * Math.log2(e4 / 48000)).toBeCloseTo(15, 1)
        audio.definirTimbre('piano')
        await audio.iniciar()
        expect([...taxas].filter(([url]) => url.includes('piano/')).every(([, t]) => t === 48000)).toBe(true)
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

    it('só gravações do site, cada arquivo pedido uma vez', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        await new Promise((r) => setTimeout(r, 0))
        expect(pedidos.every((u) => u.includes('samples/steel/'))).toBe(true)
        expect(new Set(pedidos).size).toBe(pedidos.length)
        expect(bases).toHaveLength(0)
    })

    it('Opus que não decodifica: toca a mesma gravação em AAC', async () => {
        vi.stubGlobal('document', { createElement: () => ({ canPlayType: () => 'probably' }) })
        falharWebm = true
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        expect(pedidos.some((u) => u.endsWith('.webm'))).toBe(true)
        expect(pedidos.some((u) => u.endsWith('.m4a'))).toBe(true)
        expect(audio.estadoSom.value).toBe('pronto')
    })

    it('rede volta: o toque seguinte tenta de novo', async () => {
        falhar = true
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        expect(audio.estadoSom.value).toBe('indisponivel')
        falhar = false
        await audio.iniciar()
        expect(audio.estadoSom.value).toBe('pronto')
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
})

describe('audio: timbre do aluno e troca da tela', () => {
    it('a troca vale só na tela que pediu; sair devolve o do aluno', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        const [a, b] = [Symbol('a'), Symbol('b')]
        audio.definirTimbre('piano')
        audio.trocarNaTela(a, 'dist')
        expect(audio.timbreAtual.value).toBe('dist')
        // A tela nova entra antes de a antiga sair
        audio.trocarNaTela(b, 'nylon')
        audio.desfazerTroca(a)
        expect(audio.timbreAtual.value).toBe('nylon')
        audio.desfazerTroca(b)
        expect(audio.timbreAtual.value).toBe('piano')
    })

    it('escolher nos Ajustes vence a troca da tela e continua depois dela', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        const tela = Symbol('tela')
        audio.trocarNaTela(tela, 'dist')
        audio.definirTimbre('nylon')
        audio.desfazerTroca(tela)
        expect(audio.timbreAtual.value).toBe('nylon')
    })
})

describe('audio: banda', () => {
    it('usa a guitarra gravada e para junto com o resto', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.prepararBanda()
        expect(pedidos.some((u) => u.includes('samples/electric/'))).toBe(true)
        expect(pedidos.some((u) => u.includes('samples/bateria/'))).toBe(true)
        expect(audio.bandaIncompleta.value).toBe(false)
        audio.tocarBaixo('E1', 2)
        expect(ataques).toEqual([['E1', '8n', 2]])
        audio.silenciar()
        expect(solturas).toEqual([['tudo'], ['tudo']])
    })

    it('fechar o chimbal cala o aberto; o toque leve soa mais baixo', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.prepararBanda()
        audio.tocarBateria({ peca: 'chimbal', toque: 'forte' }, 1)
        audio.tocarBateria({ peca: 'chimbal', toque: 'leve' }, 2)
        expect(solturas).toHaveLength(2)
        expect(solturas[0]![1]).toBe(1)
        expect(ataques[1]![2] as number).toBeLessThan(ataques[0]![2] as number)
        expect(ataques[0]![0]).not.toBe(ataques[1]![0])
    })

    it('gravação que falha avisa e é pedida de novo no próximo toque', async () => {
        falhar = true
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.prepararBanda()
        expect(audio.bandaIncompleta.value).toBe(true)
        falhar = false
        await audio.prepararBanda()
        expect(audio.bandaIncompleta.value).toBe(false)
    })
})

describe('audio: cordas dos ritmos', () => {
    it('cada corda cala a nota anterior; abafar solta todas e silenciar para tudo', async () => {
        falhar = false
        const { audio } = await import('../../src/compartilhado/audio')
        audio.pulsarCorda(6, 'E2', 0, 1)
        expect(ataques).toHaveLength(0)
        await audio.iniciar()
        audio.pulsarCorda(6, 'E2', 1, 0.8)
        audio.pulsarCorda(5, 'B2', 1.01, 0.7)
        expect(solturas).toHaveLength(0)
        audio.pulsarCorda(6, 'G2', 2, 0.8)
        expect(solturas).toEqual([['E2', 2]])
        audio.abafarCordas(3)
        expect(solturas[1]).toEqual([['G2', 'B2'], 3])
        audio.abafarCordas(4)
        expect(solturas).toHaveLength(2)
        audio.silenciar()
        expect(solturas.at(-1)).toEqual(['tudo'])
        expect(ataques.map((a) => a[2])).toEqual([0.8, 0.7, 0.8])
    })
})

describe('audio: primeiro toque da visita', () => {
    const esperar = () => new Promise((r) => setTimeout(r, 0))

    it('tocar sem ter ligado o áudio liga e toca só o último pedido', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        audio.definirTimbre('dist')
        audio.tocarAcorde(['E2', 'B2'])
        audio.tocarAcorde(['A2', 'E3'])
        await esperar()
        expect(audio.estadoSom.value).toBe('pronto')
        expect(ataques).toEqual([[['A2', 'E3'], undefined]])
        audio.tocarNota('C4')
        expect(ataques).toHaveLength(2)
    })

    it('silenciar cala também o sampler do centro, já trocado pelo completo', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        await audio.iniciar()
        audio.tocarNota('E2')
        await esperar()
        solturas.length = 0
        audio.silenciar()
        expect(solturas).toEqual([['tudo'], ['tudo']])
    })

    it('silenciar antes de o som chegar cancela o toque', async () => {
        const { audio } = await import('../../src/compartilhado/audio')
        audio.tocarNota('E2')
        audio.silenciar()
        await esperar()
        expect(ataques).toEqual([])
    })
})
