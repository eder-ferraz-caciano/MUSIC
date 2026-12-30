import { describe, expect, it } from 'vitest'
import { esperaDoCompasso } from '../../../src/modulos/musicas/musicas.sincronia'

describe('avanço pelo microfone', () => {
    it('acorde que já soava segura o compasso inteiro: uma batida não passa vários', () => {
        expect(esperaDoCompasso(4, 60, true)).toBe(4000)
        expect(esperaDoCompasso(3, 90, true)).toBe(2000)
    })
    it('acorde novo desconta o tempo do reconhecimento, para não atrasar a cada compasso', () => {
        expect(esperaDoCompasso(4, 60, false)).toBe(3680)
    })
})
