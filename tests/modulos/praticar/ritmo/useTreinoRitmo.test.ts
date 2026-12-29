import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

// #region Metrônomo falso: só liga, desliga e conta as chamadas
const tocando = ref(false)
const metronomo = {
    tocando,
    iniciar: vi.fn(async () => void (tocando.value = true)),
    parar: vi.fn(() => void (tocando.value = false)),
    aoTempo: () => () => {},
    horaAudio: () => null,
}
vi.mock('../../../../src/compartilhado/metronomo', () => ({ metronomo }))
vi.mock('../../../../src/modulos/evolucao/evolucao.estado', () => ({ useEvolucao: () => ({ medir: () => {} }) }))
// #endregion

const montar = async () => {
    const { useTreinoRitmo } = await import('../../../../src/modulos/praticar/ritmo/useTreinoRitmo')
    return effectScope().run(() => useTreinoRitmo())!
}

describe('treino de ritmo e metrônomo', () => {
    beforeEach(() => {
        tocando.value = false
        vi.clearAllMocks()
        vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    it('desliga o clique que ele mesmo ligou, no treino e na calibragem', async () => {
        const r = await montar()
        for (const fase of ['treinando', 'calibrando'] as const) {
            await r.comecar(fase)
            expect(tocando.value).toBe(true)
            r.parar()
            expect(tocando.value).toBe(false)
        }
    })

    it('mantém o metrônomo que o aluno já tinha ligado', async () => {
        tocando.value = true
        const r = await montar()
        await r.comecar('treinando')
        r.parar()
        expect(tocando.value).toBe(true)
    })

    it('parar o metrônomo encerra o treino', async () => {
        const r = await montar()
        await r.comecar('treinando')
        await nextTick()
        metronomo.parar()
        await nextTick()
        expect(r.fase.value).toBe('parado')
    })
})
