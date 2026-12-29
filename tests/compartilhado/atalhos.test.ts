import { describe, expect, it } from 'vitest'
import { deveIgnorar, ehEspacoLivre, interpretarTecla } from '../../src/compartilhado/atalhos'

// #region Campos editáveis
describe('deveIgnorar', () => {
    it('ignora input, select, textarea e contenteditable', () => {
        expect(deveIgnorar({ tagName: 'INPUT' })).toBe(true)
        expect(deveIgnorar({ tagName: 'select' })).toBe(true)
        expect(deveIgnorar({ tagName: 'TEXTAREA' })).toBe(true)
        expect(deveIgnorar({ tagName: 'DIV', isContentEditable: true })).toBe(true)
    })
    it('aceita botões, corpo e alvo nulo', () => {
        expect(deveIgnorar({ tagName: 'BUTTON' })).toBe(false)
        expect(deveIgnorar(null)).toBe(false)
    })
})
// #endregion

// #region Sequências
describe('interpretarTecla', () => {
    it('? abre a ajuda', () => expect(interpretarTecla(false, '?').acao).toBe('ajuda'))
    it('g seguido de letra navega', () => {
        const g = interpretarTecla(false, 'g')
        expect(g).toEqual({ aguardandoG: true })
        expect(interpretarTecla(g.aguardandoG, 'd').acao).toBe('dicionario')
        expect(interpretarTecla(true, 'l').acao).toBe('licoes')
        expect(interpretarTecla(true, 'p').acao).toBe('praticar')
        expect(interpretarTecla(true, 'i').acao).toBe('inicio')
        expect(interpretarTecla(true, 'r').acao).toBe('ritmos')
    })
    it('letra sem g ou g + tecla desconhecida não faz nada', () => {
        expect(interpretarTecla(false, 'd')).toEqual({ aguardandoG: false })
        expect(interpretarTecla(true, 'x')).toEqual({ aguardandoG: false })
    })
})
// #endregion

describe('ehEspacoLivre', () => {
    const tecla = (code: string, dono: boolean, repeat = false) =>
        ({ code, repeat, target: { closest: () => (dono ? {} : null) } }) as unknown as KeyboardEvent
    it('vale fora de botões e campos, sem repetição da tecla segurada', () => {
        expect(ehEspacoLivre(tecla('Space', false))).toBe(true)
        expect(ehEspacoLivre(tecla('Space', true))).toBe(false)
        expect(ehEspacoLivre(tecla('Space', false, true))).toBe(false)
        expect(ehEspacoLivre(tecla('Enter', false))).toBe(false)
    })
})
