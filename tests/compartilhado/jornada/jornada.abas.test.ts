import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { jornadaVazia, lerJornada, mesclarJornada } from '../../../src/compartilhado/jornada/jornada'

// #region Ambiente falso: localStorage compartilhado e evento storage entre "abas"
const memoria = new Map<string, string>()
type Ouvinte = (e: { key: string; newValue: string | null }) => void
const ouvintes = new Set<Ouvinte>()
const localFalso = {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
}
vi.stubGlobal('localStorage', localFalso)
vi.stubGlobal('window', {
    addEventListener: (_: string, f: Ouvinte) => ouvintes.add(f),
    removeEventListener: (_: string, f: Ouvinte) => ouvintes.delete(f),
})
// #endregion

const { CHAVE_JORNADA, useJornada } = await import('../../../src/compartilhado/jornada/jornada.estado')
const { useEstatisticasTreino, CHAVE_ESTATISTICAS } =
    await import('../../../src/compartilhado/treino/estatisticas.estado')
const { useProgressStore } = await import('../../../src/compartilhado/progresso.estado')

/** Cada "aba" é uma pinia nova lendo o mesmo storage. */
const novaAba = () => {
    setActivePinia(createPinia())
    return useJornada()
}

// #region Mescla pura
describe('mesclarJornada', () => {
    it('une listas, conquista mais antiga e recorde máximo', () => {
        const a = {
            ...jornadaVazia(),
            passosConcluidos: ['p1'],
            conquistas: { x: '2026-01-02' },
            recordesTroca: { k: 5 },
        }
        const b = {
            ...jornadaVazia(),
            passosConcluidos: ['p2'],
            conquistas: { x: '2026-01-01' },
            recordesTroca: { k: 9 },
        }
        const m = mesclarJornada(a, b)
        expect(m.passosConcluidos).toEqual(['p1', 'p2'])
        expect(m.conquistas.x).toBe('2026-01-01')
        expect(m.recordesTroca.k).toBe(9)
    })

    it('cenário do relatório: 360 + 20 (aba A) + 25 (aba B) = 405', () => {
        const base = { ...jornadaVazia(), xp: 360 }
        const salvoPorA = { ...base, xp: 380, passosConcluidos: ['d4-3'] }
        const localB = { ...base, xp: 385, passosConcluidos: ['d5-0'] }
        const m = mesclarJornada(salvoPorA, localB, 360)
        expect(m.xp).toBe(405)
        expect(m.passosConcluidos.sort()).toEqual(['d4-3', 'd5-0'])
    })

    it('migra dado antigo sem versão para v1', () => {
        expect(lerJornada(JSON.stringify({ xp: 7 }))).toMatchObject({ versao: 1, xp: 7 })
    })
})
// #endregion

// #region Duas abas reais (stores)
describe('duas abas', () => {
    beforeEach(() => {
        memoria.clear()
        ouvintes.clear()
        memoria.set(CHAVE_JORNADA, JSON.stringify({ ...jornadaVazia(), xp: 360 }))
    })

    it('sem evento storage, nenhuma gravação se perde', () => {
        const a = novaAba()
        const b = novaAba()
        ouvintes.clear() // simula evento não entregue
        a.concluirPasso('d4-3', 20)
        b.concluirPasso('d5-0', 25)
        const salvo = lerJornada(memoria.get(CHAVE_JORNADA) ?? null)
        expect(salvo.xp).toBe(405)
        expect(salvo.passosConcluidos.sort()).toEqual(['d4-3', 'd5-0'])
        expect(b.dados.xp).toBe(405)
    })

    it('evento storage recarrega a outra aba', () => {
        const a = novaAba()
        const b = novaAba()
        a.concluirPasso('d4-3', 20)
        const v = memoria.get(CHAVE_JORNADA) ?? null
        for (const f of ouvintes) f({ key: CHAVE_JORNADA, newValue: v })
        expect(b.dados.xp).toBe(380)
        expect(b.dados.passosConcluidos).toContain('d4-3')
        b.concluirPasso('d5-0', 25)
        expect(lerJornada(memoria.get(CHAVE_JORNADA) ?? null).xp).toBe(405)
    })

    it('treino em duas abas soma tentativas', () => {
        setActivePinia(createPinia())
        const a = useEstatisticasTreino()
        setActivePinia(createPinia())
        const b = useEstatisticasTreino()
        ouvintes.clear()
        a.registrar('notas', true)
        b.registrar('notas', false)
        const salvo = JSON.parse(memoria.get(CHAVE_ESTATISTICAS) ?? '{}')
        expect(salvo.porModo.notas).toEqual({ acertos: 1, tentativas: 2 })
        expect(salvo.versao).toBe(1)
    })

    it('lições concluídas em abas diferentes são unidas', () => {
        setActivePinia(createPinia())
        const a = useProgressStore()
        setActivePinia(createPinia())
        const b = useProgressStore()
        a.markLessonComplete('intro')
        b.markLessonComplete('chords')
        expect(JSON.parse(memoria.get('music-site-progress') ?? '{}')).toEqual({ intro: true, chords: true })
    })
})
// #endregion

// #region Fonte única da sequência e música concluída
describe('diasSeguidos e musicaConcluida', () => {
    beforeEach(() => memoria.clear())

    it('diasSeguidos une treino e trilha', () => {
        const j = novaAba()
        useEstatisticasTreino().registrar('notas', true)
        expect(j.diasSeguidos).toBe(1)
    })

    it('musicaConcluida reflete registrarMusicaTocada', () => {
        const j = novaAba()
        expect(j.musicaConcluida('m1')).toBe(false)
        j.registrarMusicaTocada('m1')
        expect(j.musicaConcluida('m1')).toBe(true)
    })
})
// #endregion

// #region Storage bloqueado ou cheio: tudo em memória
describe('storage indisponível', () => {
    afterEach(() => vi.stubGlobal('localStorage', localFalso))

    it('getter que lança (SecurityError): stores funcionam em memória', () => {
        Object.defineProperty(globalThis, 'localStorage', {
            configurable: true,
            get: () => {
                throw new Error('SecurityError')
            },
        })
        const j = novaAba()
        expect(() => j.concluirPasso('d1-0', 10)).not.toThrow()
        expect(j.dados.xp).toBe(10)
        const t = useEstatisticasTreino()
        expect(() => t.registrar('notas', true)).not.toThrow()
        const p = useProgressStore()
        expect(() => p.markLessonComplete('intro')).not.toThrow()
        expect(p.isLessonComplete('intro')).toBe(true)
        Reflect.deleteProperty(globalThis, 'localStorage')
    })

    it('setItem com QuotaExceededError não lança', () => {
        vi.stubGlobal('localStorage', {
            getItem: () => null,
            setItem: () => {
                throw new Error('QuotaExceededError')
            },
        })
        const j = novaAba()
        expect(() => j.registrarAcordeAprendido('Em')).not.toThrow()
        expect(j.dados.acordes).toEqual(['Em'])
        expect(() => useEstatisticasTreino().registrar('notas', true)).not.toThrow()
        expect(() => useProgressStore().setUserName('Ana')).not.toThrow()
    })
})
// #endregion
