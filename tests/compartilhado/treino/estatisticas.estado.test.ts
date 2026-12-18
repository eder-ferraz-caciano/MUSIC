import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// #region localStorage em memória (ambiente node)
const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
})
// #endregion

const { CHAVE_ESTATISTICAS, lerEstatisticas, useEstatisticasTreino } =
    await import('../../../src/compartilhado/treino/estatisticas.estado')

// #region Estado de estatísticas
describe('estatísticas do treino', () => {
    beforeEach(() => {
        memoria.clear()
        setActivePinia(createPinia())
    })

    it('tolera JSON inválido e campos ruins', () => {
        expect(lerEstatisticas('{oops').melhorSequencia).toBe(0)
        const d = lerEstatisticas('{"porModo":{"notas":{"acertos":3,"tentativas":"x"}},"dias":["2026-01-01",5]}')
        expect(d.porModo.notas).toEqual({ acertos: 3, tentativas: 0 })
        expect(d.dias).toEqual(['2026-01-01'])
    })

    it('registra, persiste e resume', () => {
        const e = useEstatisticasTreino()
        e.registrar('notas', true, 1)
        e.registrar('intervalos', false, 0)
        expect(e.resumo).toMatchObject({
            acertos: 1,
            tentativas: 2,
            precisao: 0.5,
            melhorSequencia: 1,
            diasSeguidos: 1,
        })
        expect(lerEstatisticas(memoria.get(CHAVE_ESTATISTICAS) ?? null).porModo.intervalos.tentativas).toBe(1)
    })

    it('conta respostas de hoje, meta e itens de revisão', () => {
        const e = useEstatisticasTreino()
        e.registrar('notas', false, 0, 'nota:C:5')
        e.registrar('intervalos', true, 1, 'intervalo:7')
        expect(e.respostasHoje).toBe(2)
        expect(e.revisaoHoje).toEqual(['nota:C:5'])
        e.definirMeta(30)
        const salvo = lerEstatisticas(memoria.get(CHAVE_ESTATISTICAS) ?? null)
        expect(salvo.meta).toBe(30)
        expect(salvo.caixas['intervalo:7']!.caixa).toBe(2)
    })
})
// #endregion
