// #region Armazenamento bloqueado: nenhum acesso pode derrubar o app (SecurityError)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

/** Lista recursiva dos fontes .ts/.vue de src. */
function fontes(dir: string): string[] {
    return readdirSync(dir).flatMap((nome) => {
        const caminho = join(dir, nome)
        if (statSync(caminho).isDirectory()) return fontes(caminho)
        return /\.(ts|vue)$/.test(nome) ? [caminho] : []
    })
}

describe('acesso ao armazenamento', () => {
    it('só armazenamento.ts toca localStorage/sessionStorage diretamente', () => {
        const diretos = fontes('src')
            .filter((f) => !f.endsWith(join('compartilhado', 'armazenamento.ts')))
            .filter((f) =>
                /\b(localStorage|sessionStorage)\b(?!\s*\*)/.test(readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')),
            )
        expect(diretos).toEqual([])
    })
})

describe('com localStorage que lança SecurityError', () => {
    beforeEach(() => {
        Object.defineProperty(globalThis, 'localStorage', {
            configurable: true,
            get() {
                throw new DOMException('bloqueado', 'SecurityError')
            },
        })
    })
    afterEach(() => {
        Reflect.deleteProperty(globalThis, 'localStorage')
    })

    it('detecta que não dá para salvar', async () => {
        const { armazenamentoDisponivel } = await import('../../src/compartilhado/armazenamento')
        expect(armazenamentoDisponivel()).toBe(false)
    })

    it('Minha progressão do Dicionário abre vazia', async () => {
        const { criarMinhaProgressao } = await import('../../src/modulos/dicionario/minha-progressao.estado')
        const p = criarMinhaProgressao()
        expect(p.itens.value).toEqual([])
        expect(() => p.adicionar('C')).not.toThrow()
    })

    it('latência do treino de ritmo lê null e grava sem lançar', async () => {
        const { lerLatencia, salvarLatencia } = await import('../../src/modulos/praticar/ritmo/ritmo')
        expect(lerLatencia()).toBeNull()
        expect(() => salvarLatencia(80)).not.toThrow()
    })

    it('todos os módulos .ts de src importam sem lançar', async () => {
        const modulos = import.meta.glob(['/src/**/*.ts', '!/src/main.ts', '!/src/**/*.d.ts', '!/src/rotas/**'])
        for (const [caminho, carregar] of Object.entries(modulos)) {
            await expect(carregar(), caminho).resolves.toBeDefined()
        }
    }, 30_000)
})
// #endregion
