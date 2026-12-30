import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'

// #region localStorage em memória (ambiente node)
const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
})
// #endregion

const { CHAVE_PREFERENCIAS, lerPreferencias, rotuloNota } = await import('../../src/compartilhado/preferencias')
const { usePreferencias } = await import('../../src/compartilhado/preferencias.estado')

// #region Notação
describe('rotuloNota', () => {
    it('mantém letras', () => expect(rotuloNota('C#', 'letras')).toBe('C#'))
    it('converte para solfejo mantendo acidente e sufixo', () => {
        expect(rotuloNota('C', 'solfejo')).toBe('Dó')
        expect(rotuloNota('F#', 'solfejo')).toBe('Fá#')
        expect(rotuloNota('Am7', 'solfejo')).toBe('Lám7')
        expect(rotuloNota('G', 'solfejo')).toBe('Sol')
        expect(rotuloNota('G/B', 'solfejo')).toBe('Sol/Si')
        expect(rotuloNota('D/F♯', 'solfejo')).toBe('Ré/Fá♯')
        expect(rotuloNota('C6/9', 'solfejo')).toBe('Dó6/9')
    })
    it('deixa rótulos que não são nota', () => expect(rotuloNota('R', 'solfejo')).toBe('R'))
})
// #endregion

// #region Persistência
describe('preferências', () => {
    beforeEach(() => {
        memoria.clear()
        setActivePinia(createPinia())
    })

    it('tolera JSON inválido e campos ruins', () => {
        expect(lerPreferencias('{oops')).toEqual({ canhoto: false, notacao: 'letras', instrumento: 'violao' })
        expect(lerPreferencias('{"canhoto":"sim","notacao":"x"}')).toEqual({
            canhoto: false,
            notacao: 'letras',
            instrumento: 'violao',
        })
        expect(lerPreferencias('{"canhoto":true,"notacao":"solfejo"}')).toEqual({
            canhoto: true,
            notacao: 'solfejo',
            instrumento: 'violao',
        })
    })

    it('lê o instrumento guitarra', () => {
        expect(lerPreferencias('{"instrumento":"guitarra"}').instrumento).toBe('guitarra')
        expect(lerPreferencias('{"curso":"vozes"}').curso).toBe('vozes')
        expect(lerPreferencias('{"curso":"flauta"}').curso).toBeUndefined()
        expect(lerPreferencias('{"instrumento":"banjo"}').instrumento).toBe('violao')
    })

    it('salva alterações', async () => {
        const p = usePreferencias()
        p.canhoto = true
        p.notacao = 'solfejo'
        await nextTick()
        expect(JSON.parse(memoria.get(CHAVE_PREFERENCIAS)!)).toEqual({
            canhoto: true,
            notacao: 'solfejo',
            instrumento: 'violao',
        })
        expect(p.rotulo('E')).toBe('Mi')
    })
})
// #endregion
