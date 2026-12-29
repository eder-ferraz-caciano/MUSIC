import { afterEach, describe, expect, it, vi } from 'vitest'
import { gravarJson, gravarTexto, lerTexto, ouvirChave } from '../../src/compartilhado/armazenamento'

// #region Storage bloqueado, cheio e evento entre abas
describe('armazenamento', () => {
    afterEach(() => vi.unstubAllGlobals())

    it('getter de localStorage que lança (SecurityError) não quebra', () => {
        Object.defineProperty(globalThis, 'localStorage', {
            configurable: true,
            get: () => {
                throw new Error('SecurityError')
            },
        })
        expect(lerTexto('x')).toBeNull()
        expect(gravarTexto('x', '1')).toBe(false)
        Reflect.deleteProperty(globalThis, 'localStorage')
    })

    it('setItem cheio (QuotaExceededError) devolve false', () => {
        vi.stubGlobal('localStorage', {
            getItem: () => null,
            setItem: () => {
                throw new Error('QuotaExceededError')
            },
        })
        expect(gravarJson('x', { a: 1 })).toBe(false)
    })

    it('grava e lê quando disponível', () => {
        const m = new Map<string, string>()
        vi.stubGlobal('localStorage', {
            getItem: (k: string) => m.get(k) ?? null,
            setItem: (k: string, v: string) => m.set(k, v),
        })
        expect(gravarJson('x', [1])).toBe(true)
        expect(lerTexto('x')).toBe('[1]')
    })

    it('lê a evolução e a calibragem salvas com o nome anterior do app, até gravar na chave nova', () => {
        const m = new Map([
            ['roda:evolucao', '[1]'],
            ['roda:latencia-ms', '80'],
        ])
        vi.stubGlobal('localStorage', {
            getItem: (k: string) => m.get(k) ?? null,
            setItem: (k: string, v: string) => m.set(k, v),
        })
        expect(lerTexto('music-site-evolucao')).toBe('[1]')
        expect(lerTexto('music-site-latencia-ms')).toBe('80')
        gravarTexto('music-site-evolucao', '[1,2]')
        expect(lerTexto('music-site-evolucao')).toBe('[1,2]')
    })

    it('ouvirChave só reage à chave pedida e para de ouvir', () => {
        const ouvintes = new Set<(e: { key: string; newValue: string | null }) => void>()
        vi.stubGlobal('window', {
            addEventListener: (_: string, f: (e: { key: string; newValue: string | null }) => void) => ouvintes.add(f),
            removeEventListener: (_: string, f: (e: { key: string; newValue: string | null }) => void) =>
                ouvintes.delete(f),
        })
        const visto: (string | null)[] = []
        const parar = ouvirChave('a', (v) => visto.push(v))
        for (const f of ouvintes) f({ key: 'b', newValue: '1' })
        for (const f of ouvintes) f({ key: 'a', newValue: '2' })
        parar()
        expect(visto).toEqual(['2'])
        expect(ouvintes.size).toBe(0)
    })
})
// #endregion
