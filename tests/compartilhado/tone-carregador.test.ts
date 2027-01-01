import { expect, it, vi } from 'vitest'

// Rede fora na primeira tentativa: o módulo só chega na segunda
let tentativas = 0
vi.mock('tone', () => {
    if (++tentativas === 1) throw new Error('offline')
    return { start: () => Promise.resolve() }
})

it('falha ao baixar o motor de áudio não fica guardada: o próximo toque tenta de novo', async () => {
    const { carregarTone } = await import('../../src/compartilhado/tone-carregador')
    await expect(carregarTone()).rejects.toThrow()
    const Tone = await carregarTone()
    expect(Tone.start).toBeTypeOf('function')
    // Depois de chegar, é um só para o app inteiro
    expect(carregarTone()).toBe(carregarTone())
})
