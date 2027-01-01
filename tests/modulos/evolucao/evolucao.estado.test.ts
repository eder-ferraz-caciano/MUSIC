import { beforeEach, expect, it, vi } from 'vitest'

// #region Armazenamento em memória, dividido com a "outra aba"
const memoria = new Map<string, string>()
let aoMudar: (novo: string | null) => void = () => {}
vi.mock('../../../src/compartilhado/armazenamento', () => ({
    lerTexto: (k: string) => memoria.get(k) ?? null,
    gravarJson: (k: string, v: unknown) => memoria.set(k, JSON.stringify(v)),
    ouvirChave: (_k: string, cb: typeof aoMudar) => (aoMudar = cb),
}))
const CHAVE = 'music-site-evolucao'
const daOutraAba = { data: '2026-12-30', tipo: 'troca', chave: 'Em→Am', valor: 20 }
// #endregion

beforeEach(() => {
    memoria.clear()
    vi.resetModules()
})
const abrir = async () => (await import('../../../src/modulos/evolucao/evolucao.estado')).useEvolucao()

it('medir não apaga o que outra aba mediu', async () => {
    const e = await abrir()
    memoria.set(CHAVE, JSON.stringify([daOutraAba]))
    e.medir('ritmo', 'ritmo', 80)
    expect((JSON.parse(memoria.get(CHAVE)!) as { valor: number }[]).map((m) => m.valor)).toEqual([20, 80])
})

it('a medição da outra aba aparece nesta', async () => {
    const e = await abrir()
    aoMudar(JSON.stringify([daOutraAba]))
    expect(e.historico.value).toEqual([daOutraAba])
})
