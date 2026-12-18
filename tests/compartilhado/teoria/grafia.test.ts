import { describe, expect, it } from 'vitest'
import { chaveBusca, formatarAcidentes } from '../../../src/compartilhado/teoria'

// #region Exibição de acidentes
describe('formatarAcidentes', () => {
    it('troca # e b por ♯ e ♭', () => {
        expect(formatarAcidentes('C#')).toBe('C♯')
        expect(formatarAcidentes('Bbmaj7')).toBe('B♭maj7')
        expect(formatarAcidentes('D/F#')).toBe('D/F♯')
        expect(formatarAcidentes('C7b9')).toBe('C7♭9')
    })
    it('mantém o que já está formatado ou não tem acidente', () => {
        expect(formatarAcidentes('F♯m7♭5')).toBe('F♯m7♭5')
        expect(formatarAcidentes('Bm')).toBe('Bm')
        expect(formatarAcidentes('Dó#')).toBe('Dó♯')
    })
})
// #endregion

// #region Chave de busca
describe('chaveBusca', () => {
    it('# e ♯ dão a mesma chave', () => expect(chaveBusca('F#m')).toBe(chaveBusca('F♯m')))
    it('b e ♭ dão a mesma chave', () => expect(chaveBusca('Bb7')).toBe(chaveBusca('B♭7')))
    it('enarmônicos coincidem', () => {
        expect(chaveBusca('Gb')).toBe(chaveBusca('F♯'))
        expect(chaveBusca('eb')).toBe(chaveBusca('D♯'))
    })
    it('acidente no baixo e no sufixo', () => {
        expect(chaveBusca('D/F#')).toBe(chaveBusca('D/G♭'))
        expect(chaveBusca('C7b9')).toBe(chaveBusca('C7♭9'))
    })
    it('texto comum só vira minúsculo', () => expect(chaveBusca(' Hendrix ')).toBe('hendrix'))
})
// #endregion
