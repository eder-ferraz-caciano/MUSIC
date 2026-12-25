import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// #region localStorage em memória (ambiente node)
const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
    removeItem: (k: string) => memoria.delete(k),
    clear: () => memoria.clear(),
})
// #endregion

const { useProgressStore } = await import('../../../src/compartilhado/progresso.estado')
const { useJornada } = await import('../../../src/compartilhado/jornada/jornada.estado')
const { TRILHA } = await import('../../../src/modulos/trilha/trilha.dados')
const { concluirPassoDaTrilha } = await import('../../../src/modulos/trilha/trilha.regras')

// #region Fluxo completo: nome → 7 dias → primeira música
describe('fluxo da trilha', () => {
    beforeEach(() => {
        memoria.clear()
        setActivePinia(createPinia())
    })

    it('Dia 4 do violão fecha sem o E (passo opcional)', () => {
        const j = useJornada()
        const d4 = TRILHA[3]!
        const r = d4.passos.map((p, i) => (p.opcional ? 'pulado' : concluirPassoDaTrilha(j, d4, i)))
        expect(r).toContain('pulado')
        expect(j.dados.diasConcluidos).toContain(4)
    })

    it('Dia 7 só conclui depois de tocar a música', () => {
        useProgressStore().setUserName('Ana')
        expect(useProgressStore().userName).toBe('Ana')
        const j = useJornada()

        for (const d of TRILHA.slice(0, 6)) {
            const r = d.passos.map((_, i) => concluirPassoDaTrilha(j, d, i))
            expect(r.at(-1)).toBe('dia')
        }
        expect(j.dados.diasConcluidos).toEqual([1, 2, 3, 4, 5, 6])
        expect(j.proximoDia).toBe(7)

        const d7 = TRILHA[6]!
        expect(concluirPassoDaTrilha(j, d7, 0)).toBe('passo')
        expect(concluirPassoDaTrilha(j, d7, 1)).toBe('bloqueado')
        expect(j.dados.diasConcluidos).not.toContain(7)
        expect(j.dados.conquistas['musica-1']).toBeUndefined()

        // O player registra quando a música termina inteira
        j.registrarMusicaTocada('primeiros-passos')
        expect(concluirPassoDaTrilha(j, d7, 1)).toBe('dia')
        expect(j.dados.diasConcluidos).toContain(7)
    })
})
// #endregion
