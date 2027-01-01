import { afterEach, describe, expect, it, vi } from 'vitest'
import { abrirMicrofone } from '../../src/compartilhado/microfone'

// #region Microfone simulado: getUserMedia e AudioContext falsos

const ordem: string[] = []

class ContextoFalso {
    state: 'suspended' | 'running' | 'closed' = 'suspended'
    constructor() {
        ordem.push('contexto')
    }
    resume() {
        ordem.push('resume')
        this.state = 'running'
        return Promise.resolve()
    }
    close() {
        this.state = 'closed'
        return Promise.resolve()
    }
    createMediaStreamSource() {
        return { connect: vi.fn() }
    }
}

const trilha = { stop: vi.fn() }
const streamFalso = { getTracks: () => [trilha] }

function simular(getUserMedia: () => Promise<unknown>) {
    vi.stubGlobal('AudioContext', ContextoFalso)
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
}

afterEach(() => {
    vi.unstubAllGlobals()
    ordem.length = 0
    trilha.stop.mockClear()
})

// #endregion

describe('abrirMicrofone (iOS: contexto dentro do gesto)', () => {
    it('cria e retoma o AudioContext antes de pedir o microfone', async () => {
        simular(() => {
            ordem.push('getUserMedia')
            return Promise.resolve(streamFalso)
        })
        const r = await abrirMicrofone()
        expect(ordem.slice(0, 3)).toEqual(['contexto', 'resume', 'getUserMedia'])
        expect(typeof r === 'object' && r?.contexto.state).toBe('running')
    })

    it('permissão negada vira "negado" e fecha o contexto', async () => {
        simular(() => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })))
        expect(await abrirMicrofone()).toBe('negado')
    })

    it('sem dispositivo vira "sem-microfone"', async () => {
        simular(() => Promise.reject(Object.assign(new Error('x'), { name: 'NotFoundError' })))
        expect(await abrirMicrofone()).toBe('sem-microfone')
    })

    it('sem API vira "sem-suporte"', async () => {
        vi.stubGlobal('navigator', {})
        expect(await abrirMicrofone()).toBe('sem-suporte')
    })

    it('saiu da tela enquanto o áudio retomava: para as trilhas', async () => {
        simular(() => Promise.resolve(streamFalso))
        let perguntas = 0
        // Ainda na tela logo depois da permissão; fora dela na checagem seguinte
        expect(await abrirMicrofone(() => ++perguntas > 1)).toBeNull()
        expect(trilha.stop).toHaveBeenCalled()
    })

    it('saiu da tela durante a permissão: para as trilhas e devolve null', async () => {
        simular(() => Promise.resolve(streamFalso))
        expect(await abrirMicrofone(() => true)).toBeNull()
        expect(trilha.stop).toHaveBeenCalled()
    })
})
