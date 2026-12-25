import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Sem DOM: confere a regra no código do Painel
describe('cartão Sua guitarra', () => {
    it('nos Dias 1–3 vem depois da jornada', () => {
        const painel = readFileSync('src/modulos/painel/PainelTela.vue', 'utf8')
        expect(painel).toMatch(/guitarraDepois = computed\(\(\) => jornada\.vencidos\.length < 3\)/)
        const jornada = painel.indexOf('<CartaoJornada />')
        expect(painel.indexOf('&& guitarraDepois"')).toBeGreaterThan(jornada)
        expect(painel.indexOf('&& !guitarraDepois"')).toBeLessThan(jornada)
    })
})
