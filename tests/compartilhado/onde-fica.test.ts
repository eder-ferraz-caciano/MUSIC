import { describe, expect, it } from 'vitest'
import { ondeFica } from '../../src/compartilhado/treino/perguntas'

describe('casas por extenso', () => {
    it('a casa 0 é a corda solta', () => {
        expect(ondeFica([0, 12])).toBe('na corda solta e na casa 12')
        expect(ondeFica([3], 'ou')).toBe('na casa 3')
    })
})
