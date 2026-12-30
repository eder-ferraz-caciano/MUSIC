import { describe, expect, it } from 'vitest'
import { conselhoPrimeiroSom } from '../../src/modulos/trilha/trilha.regras'

describe('conselho do primeiro som (6ª corda)', () => {
    it.each([82.41, 164.81])('%s Hz: corda certa, nada a dizer', (hz) => {
        expect(conselhoPrimeiroSom(hz)).toBe('')
    })
    it('outra corda afinada nunca vira conselho de mexer na tarraxa', () => {
        expect(conselhoPrimeiroSom(110)).toMatch(/Parece a 5ª corda.*não precisa mexer/)
        expect(conselhoPrimeiroSom(329.63)).toMatch(/Parece a 1ª corda/)
    })
    it('corda certa fora do tom diz para que lado', () => {
        expect(conselhoPrimeiroSom(87.31)).toMatch(/um pouco alta/)
        expect(conselhoPrimeiroSom(69.3)).toMatch(/bem baixa/)
    })
})
