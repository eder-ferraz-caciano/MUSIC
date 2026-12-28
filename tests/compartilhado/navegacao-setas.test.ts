import { describe, expect, it } from 'vitest'
import { proximoIndice } from '../../src/compartilhado/navegacao-setas'

// #region Setas circulam pela lista; Home/End vão às pontas; outras teclas não navegam
describe('proximoIndice', () => {
    it('setas avançam e voltam, dando a volta nas pontas', () => {
        expect(proximoIndice(0, 'ArrowDown', 5)).toBe(1)
        expect(proximoIndice(4, 'ArrowRight', 5)).toBe(0)
        expect(proximoIndice(0, 'ArrowUp', 5)).toBe(4)
        expect(proximoIndice(2, 'ArrowLeft', 5)).toBe(1)
    })
    it('Home e End', () => {
        expect(proximoIndice(3, 'Home', 5)).toBe(0)
        expect(proximoIndice(1, 'End', 5)).toBe(4)
    })
    it('outras teclas e lista vazia não navegam', () => {
        expect(proximoIndice(1, 'Enter', 5)).toBeNull()
        expect(proximoIndice(0, 'ArrowDown', 0)).toBeNull()
    })
})
// #endregion
