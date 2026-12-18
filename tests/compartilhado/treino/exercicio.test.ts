import { describe, expect, it } from 'vitest'
import { aprovado, gerarExercicio, registroDe } from '../../../src/compartilhado/treino/exercicio'
import { CONFIG_NIVEL_NOTAS } from '../../../src/compartilhado/treino/perguntas'

let s = 7
const rng = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
}

// #region Exercício de fim de lição
describe('exercício da lição', () => {
    it('notas: 5 naturais nas cordas 6 e 5, com chave de revisão', () => {
        const ex = gerarExercicio('notas', rng)
        expect(ex).toHaveLength(5)
        for (const p of ex) {
            if (p.tipo !== 'nota') throw new Error('tipo errado')
            expect(CONFIG_NIVEL_NOTAS.iniciante.cordas).toContain(p.pergunta.corda)
            expect(registroDe(p).item).toBe(`nota:${p.pergunta.nota}:${p.pergunta.corda}`)
        }
    })

    it('notas: não repete pergunta na sessão de 5', () => {
        for (let k = 0; k < 50; k++) {
            const itens = gerarExercicio('notas', rng).map((p) => registroDe(p).item)
            expect(new Set(itens).size).toBe(itens.length)
        }
    })

    it('acordes: maior/menor; escalas: 3M, 4J, 5J e 8ª', () => {
        for (const p of gerarExercicio('acordes', rng)) expect(registroDe(p).modo).toBe('maior-menor')
        for (const p of gerarExercicio('intervalos', rng, 20)) {
            if (p.tipo !== 'ouvido') throw new Error('tipo errado')
            expect(['4', '5', '7', '12']).toContain(p.pergunta.resposta)
            expect(registroDe(p).item).toBe(`intervalo:${p.pergunta.resposta}`)
        }
    })

    it('aprova com 3 de 5', () => {
        expect(aprovado(2)).toBe(false)
        expect(aprovado(3)).toBe(true)
    })
})
// #endregion
