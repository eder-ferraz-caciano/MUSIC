import { describe, expect, it } from 'vitest'
import { BATIDAS } from '../../src/compartilhado/batidas'
import { contagemDaBatida, descricaoDaBatida } from '../../src/componentes/BatidaAnimada.rotulos'

describe('rótulos da batida', () => {
    it('conta "1 e 2 e…" conforme os tempos', () => {
        expect(contagemDaBatida(BATIDAS.pop).join(' ')).toBe('1 e 2 e 3 e 4 e')
        expect(contagemDaBatida(BATIDAS.valsa).join(' ')).toBe('1 e 2 e 3 e')
    })
    it('descreve o padrão para leitores de tela', () => {
        expect(descricaoDaBatida(BATIDAS['quatro-baixo'])).toMatch(/^Batida 4 para baixo: baixo, pausa/)
        expect(descricaoDaBatida(BATIDAS.pop)).toContain('baixo, pausa, baixo, cima, pausa, cima, baixo, cima')
    })
})
