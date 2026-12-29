import { describe, expect, it } from 'vitest'
import { deslocamentoParaVer } from '../../../src/compartilhado/rolagem'
import { rolagemDaCaixa } from '../../../src/modulos/musicas/useSeguirCompasso'

describe('página acompanha o compasso', () => {
    const livre = { topo: 270, base: 680 }
    it('rola só o necessário, para cima ou para baixo', () => {
        expect(deslocamentoParaVer({ topo: 300, base: 360 }, livre)).toBe(0)
        expect(deslocamentoParaVer({ topo: 700, base: 760 }, livre)).toBe(80)
        expect(deslocamentoParaVer({ topo: 100, base: 160 }, livre)).toBe(-170)
        // Mais alto que a faixa: mostra o começo
        expect(deslocamentoParaVer({ topo: 300, base: 900 }, livre)).toBe(30)
    })
    it('a caixa para nas pontas', () => {
        expect(rolagemDaCaixa(20, 300, 900)).toBe(0)
        expect(rolagemDaCaixa(400, 300, 900)).toBe(300)
        expect(rolagemDaCaixa(850, 300, 900)).toBe(600)
        expect(rolagemDaCaixa(100, 300, 200)).toBe(0)
    })
})
