import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// #region localStorage em memória (ambiente node)
const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
})
// #endregion

const { TAMANHO_MAX_NOME, normalizarNome, useProgressStore } = await import('../../src/compartilhado/progresso.estado')

// #region Nome do usuário: limpo e limitado
describe('normalizarNome', () => {
    it('remove espaços nas pontas', () => expect(normalizarNome('  Ana  ')).toBe('Ana'))
    it('corta no limite', () => expect(normalizarNome('x'.repeat(80))).toHaveLength(TAMANHO_MAX_NOME))
    it('não parte emoji', () => expect(Array.from(normalizarNome('🎸'.repeat(40)))).toHaveLength(TAMANHO_MAX_NOME))
})

describe('useProgressStore (nome)', () => {
    beforeEach(() => memoria.clear())
    it('corta nome longo já salvo ao ler', () => {
        memoria.set('music-site-username', 'a'.repeat(80))
        setActivePinia(createPinia())
        expect(useProgressStore().userName).toHaveLength(TAMANHO_MAX_NOME)
    })
    it('salva o nome normalizado', () => {
        setActivePinia(createPinia())
        useProgressStore().setUserName(`  ${'b'.repeat(50)} `)
        expect(memoria.get('music-site-username')).toBe('b'.repeat(TAMANHO_MAX_NOME))
    })
})
// #endregion
