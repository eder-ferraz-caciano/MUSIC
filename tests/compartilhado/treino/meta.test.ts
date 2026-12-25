import { describe, expect, it } from 'vitest'
import { progressoMeta, rotuloMetaDiaria, textoMeta } from '../../../src/compartilhado/treino/meta'

// #region Meta diária
describe('meta diária', () => {
    it('não passa do limite e diz quando bateu', () => {
        expect(textoMeta(12, 20)).toBe('12/20')
        expect(textoMeta(20, 20)).toBe('20/20 ✓ Meta batida')
        expect(textoMeta(41, 20)).toBe('20/20 ✓ Meta batida')
        expect(progressoMeta(-3, 20).feitas).toBe(0)
        expect(rotuloMetaDiaria(41, 20)).toBe('Meta diária: 20/20 respostas no treino ✓ batida')
    })
})
// #endregion
