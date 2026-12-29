import { describe, expect, it } from 'vitest'
import { CREDITOS } from '../../../src/modulos/creditos/creditos.dados'

// #region Créditos exigidos pelas licenças
describe('créditos', () => {
    it('toda obra tem autor, licença e links; o banco antigo (FluidR3) não aparece mais', () => {
        expect(CREDITOS.some((c) => c.obra.includes('FluidR3'))).toBe(false)
        for (const c of CREDITOS) {
            expect(c.autor, c.obra).toBeTruthy()
            expect(c.licenca, c.obra).toBeTruthy()
            expect(c.linkObra, c.obra).toMatch(/^https:\/\//)
            expect(c.linkLicenca, c.obra).toMatch(/^https:\/\//)
        }
    })
})
// #endregion
