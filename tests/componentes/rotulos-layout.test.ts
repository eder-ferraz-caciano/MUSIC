import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Testes de layout sem DOM: conferem as medidas no código-fonte
describe('rótulos que não se sobrepõem', () => {
    it('"3fr" termina antes da bolinha da 6ª corda', () => {
        const diagrama = readFileSync('src/componentes/DiagramaAcorde.vue', 'utf8')
        const dedos = readFileSync('src/componentes/DiagramaAcordeDedos.vue', 'utf8')
        const padX = Number(/const PAD_X = (\d+)/.exec(diagrama)![1])
        const folga = Number(/const X_CASA_BASE = PAD_X - (\d+)/.exec(diagrama)![1])
        const raio = Number(/r="(\d+(?:\.\d+)?)"\s*\n?[^]*?class="[^"]*dedo/.exec(dedos)?.[1] ?? 8.5)
        expect(padX - folga).toBeLessThan(padX - raio)
    })
    it('Plano de hoje: "N min" não se separa e o verbo pode quebrar antes dele', () => {
        const plano = readFileSync('src/modulos/painel/componentes/PlanoDoDia.vue', 'utf8')
        expect(plano).toMatch(/\.plano__minutos \{\s*@apply whitespace-nowrap/)
        expect(plano).not.toMatch(/\.plano__verbo \{[^}]*whitespace-nowrap/)
    })
})
