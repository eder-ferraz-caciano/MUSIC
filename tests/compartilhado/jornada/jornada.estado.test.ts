import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// #region localStorage em memória (ambiente node)
const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
})
// #endregion

const { CHAVE_JORNADA, useJornada, registrarMusicaTocada } =
    await import('../../../src/compartilhado/jornada/jornada.estado')

// #region Store da jornada
describe('store da jornada', () => {
    beforeEach(() => {
        memoria.clear()
        setActivePinia(createPinia())
    })

    it('registra acordes e músicas sem duplicar XP', () => {
        const j = useJornada()
        expect(j.registrarAcordeAprendido('Em')).toContain('acorde-1')
        j.registrarAcordeAprendido('Em')
        registrarMusicaTocada('primeiros-passos')
        expect(j.dados.acordes).toEqual(['Em'])
        expect(j.dados.xp).toBe(60)
        expect(j.frase).toBe('Você já sabe 1 acorde e 1 música')
        expect(JSON.parse(memoria.get(CHAVE_JORNADA) ?? '{}').xp).toBe(60)
    })

    it('passo dá XP uma vez; dia concluído avança', () => {
        const j = useJornada()
        expect(j.concluirPasso('d1-0', 10)).toBe(10)
        expect(j.concluirPasso('d1-0', 10)).toBe(0)
        j.concluirDia(1)
        expect(j.proximoDia).toBe(2)
        expect(j.dados.conquistas['dia-1']).toBeTruthy()
    })

    it('guarda recorde de troca por par', () => {
        const j = useJornada()
        expect(j.registrarTroca('G', 'C', 12)).toBe(true)
        expect(j.registrarTroca('G', 'C', 10)).toBe(false)
        expect(j.registrarTroca('G', 'C', 21)).toBe(true)
        expect(j.dados.recordesTroca['G→C']).toBe(21)
        expect(j.dados.conquistas['trocas-20']).toBeTruthy()
    })
})
// #endregion
