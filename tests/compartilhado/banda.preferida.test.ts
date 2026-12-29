import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// #region Banda ligada por padrão, escolha salva e entrada gradual
const memoria = new Map<string, string>()
const CHAVE = 'music-site-banda'

async function abrir() {
    vi.resetModules()
    vi.doMock('../../src/compartilhado/banda', () => ({ banda: { preparar: async () => {} } }))
    return (await import('../../src/compartilhado/banda.preferida')).useBandaPreferida()
}

describe('preferência da banda', () => {
    beforeEach(() => {
        memoria.clear()
        vi.stubGlobal('localStorage', {
            getItem: (k: string) => memoria.get(k) ?? null,
            setItem: (k: string, v: string) => memoria.set(k, v),
        })
    })
    afterEach(() => vi.unstubAllGlobals())

    it('começa ligada e soa desde a primeira volta', async () => {
        expect((await abrir()).soa(0)).toBe(true)
    })

    it('desligada pelo aluno, continua desligada na próxima visita e em qualquer volta', async () => {
        await (await abrir()).alternar(true)
        expect(JSON.parse(memoria.get(CHAVE)!)).toEqual({ ligada: false, introduzir: false })
        const depois = await abrir()
        expect([0, 1, 2, 9].map(depois.soa)).toEqual([false, false, false, false])
    })

    it('entrada gradual espera 2 voltas e nunca religa quem desligou', async () => {
        const b = await abrir()
        b.introduzir.value = true
        expect([0, 1, 2, 3].map(b.soa)).toEqual([false, false, true, true])
        b.reiniciar()
        await b.alternar(true)
        expect([0, 1, 2, 3].map(b.soa)).toEqual([false, false, false, false])
    })

    it('ligada com a música andando, entra na hora mesmo com a entrada gradual', async () => {
        const b = await abrir()
        b.introduzir.value = true
        await b.alternar(true)
        await b.alternar(true)
        expect(b.soa(0)).toBe(true)
    })

    it('dado salvo inválido volta ao padrão', async () => {
        memoria.set(CHAVE, '{"ligada":"não"')
        expect((await abrir()).ligada.value).toBe(true)
    })
})
// #endregion
