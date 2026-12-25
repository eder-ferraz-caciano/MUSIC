import { describe, expect, it } from 'vitest'
import {
    ContadorTrocasMic,
    recordeMicPlausivel,
    SEGURAR_MS,
    valeRecorde,
} from '../../../src/modulos/trilha/troca-microfone'

// #region Troca de acordes contada pelo microfone
/** Toca um acorde estável por `ms` (quadros a cada 80 ms, como o reconhecedor). */
function soar(c: ContadorTrocasMic, lado: 'de' | 'para' | null, inicio: number, ms: number): number {
    for (let t = inicio; t <= inicio + ms; t += 80) c.ouvir(lado, t)
    return inicio + ms + 80
}

describe('ContadorTrocasMic', () => {
    it('conta só trocas reais entre os dois acordes', () => {
        const c = new ContadorTrocasMic()
        let t = soar(c, 'de', 0, 600) // primeiro acorde: não é troca
        t = soar(c, 'para', t, 600)
        t = soar(c, null, t, 300) // silêncio no meio da troca
        t = soar(c, 'de', t, 600)
        t = soar(c, 'de', t, 600) // repetir o mesmo acorde não conta
        soar(c, 'para', t, 600)
        expect(c.trocas).toBe(3)
    })

    it('acorde "de passagem" mais curto que o tempo de segurar não conta', () => {
        const c = new ContadorTrocasMic()
        let t = soar(c, 'de', 0, 600)
        t = soar(c, 'para', t, SEGURAR_MS - 100)
        soar(c, 'de', t, 600)
        expect(c.trocas).toBe(0)
    })

    it('zerar recomeça; recorde pelo microfone aceita até 90/min', () => {
        const c = new ContadorTrocasMic()
        soar(c, 'para', soar(c, 'de', 0, 400), 400)
        expect(c.trocas).toBe(1)
        c.zerar()
        expect(c.trocas).toBe(0)
        expect(recordeMicPlausivel(65)).toBe(true)
        expect(recordeMicPlausivel(120)).toBe(false)
        expect(valeRecorde(65, true, false)).toBe(true)
        expect(valeRecorde(65, false, false)).toBe(false)
    })
})
// #endregion
