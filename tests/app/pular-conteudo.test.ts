import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Sem DOM nos testes: confere que a casca tem o link e que toda tela usa <main> (alvo do link)
describe('pular para o conteúdo', () => {
    it('o App tem o link antes de tudo e cada casca de tela tem <main>', () => {
        const app = readFileSync('src/App.vue', 'utf8')
        expect(app.indexOf('Pular para o conteúdo')).toBeLessThan(app.indexOf('<AvisoArmazenamento'))
        expect(readFileSync('src/componentes/Pagina.vue', 'utf8')).toContain('<main')
        expect(readFileSync('src/modulos/boas-vindas/BoasVindasTela.vue', 'utf8')).toContain('<main')
    })
})
