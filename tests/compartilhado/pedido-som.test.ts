import { describe, expect, it, vi } from 'vitest'

// Áudio que só fica pronto quando o teste libera (conexão lenta)
const esperas: Array<() => void> = []
vi.mock('../../src/compartilhado/audio', () => ({
    audio: { iniciar: () => new Promise<void>((r) => esperas.push(r)) },
}))
const { usePedidoSom } = await import('../../src/compartilhado/pedido-som')
const liberar = () => esperas.splice(0).forEach((r) => r())

describe('pedido de som em conexão lenta', () => {
    it('só o último pedido vale', async () => {
        const som = usePedidoSom()
        const pedidos = [som.ligar(), som.ligar(), som.ligar()]
        liberar()
        expect(await Promise.all(pedidos)).toEqual([false, false, true])
    })

    it('cancelar (parar ou sair da tela) invalida o que ainda espera', async () => {
        const som = usePedidoSom()
        const pedido = som.ligar()
        som.cancelar()
        liberar()
        expect(await pedido).toBe(false)
    })
})
