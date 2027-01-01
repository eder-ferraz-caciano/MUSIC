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
const { concluirPassoDaTrilha, passoInicial, passoSeguinte } = await import('../../../src/modulos/trilha/trilha.regras')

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

    it('rever um dia já feito passa por todos os passos antes de celebrar', () => {
        const j = useJornada()
        const d = TRILHA[1]!
        d.passos.forEach((_, i) => concluirPassoDaTrilha(j, d, i))
        const r = d.passos.map((_, i) => concluirPassoDaTrilha(j, d, i))
        expect(r).toEqual([...d.passos.slice(1).map(() => 'passo'), 'dia'])
    })

    it('abre no passo pedido pelo plano; pedido estranho abre no primeiro pendente', () => {
        expect(passoInicial([true, true, true], '3')).toBe(2)
        for (const ruim of [undefined, '0', '9', 'x', ['2']]) expect(passoInicial([true, false, false], ruim)).toBe(1)
        expect(passoInicial([true, true], undefined)).toBe(0)
    })

    it('depois de concluir: pendente adiante, depois o que ficou para trás e, na revisão, o próximo', () => {
        expect(passoSeguinte([true, true, false], 0)).toBe(2)
        expect(passoSeguinte([false, true, true], 2)).toBe(0)
        expect(passoSeguinte([true, true, true], 0)).toBe(1)
        expect(passoSeguinte([true, true, true], 2)).toBe(2)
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
