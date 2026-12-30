import { existsSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { arquivosDeSom, TAMANHO_SONS } from '../../src/compartilhado/sons-offline'

describe('sons para usar sem internet', () => {
    it.each(['webm', 'm4a'] as const)(
        '%s: todo arquivo da lista existe, sem repetir, e o tamanho anunciado confere',
        (ext) => {
            const arquivos = arquivosDeSom(ext)
            expect(new Set(arquivos).size).toBe(arquivos.length)
            expect(arquivos.filter((a) => !existsSync(`public/${a}`))).toEqual([])
            const mega = arquivos.reduce((s, a) => s + statSync(`public/${a}`).size, 0) / 1e6
            expect(Math.abs(mega - parseFloat(TAMANHO_SONS))).toBeLessThan(0.6)
        },
    )
})
