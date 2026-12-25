import { describe, expect, it } from 'vitest'
import { CREDITOS } from '../../../src/modulos/creditos/creditos.dados'

// #region Créditos exigidos pelas licenças
describe('créditos', () => {
    it('atribui os samples FluidR3_GM (CC BY 3.0) e as fontes OFL, com links', () => {
        const samples = CREDITOS.find((c) => c.obra.includes('FluidR3_GM'))!
        expect(samples.licenca).toBe('CC BY 3.0')
        expect(samples.autor).toContain('Frank Wen')
        for (const c of CREDITOS) {
            expect(c.linkObra, c.obra).toMatch(/^https:\/\//)
            expect(c.linkLicenca, c.obra).toMatch(/^https:\/\//)
        }
    })
})
// #endregion
