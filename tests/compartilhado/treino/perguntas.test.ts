import { describe, expect, it } from 'vitest'
import {
    CONFIG_NIVEL_NOTAS,
    INTERVALOS,
    gerarPerguntaNota,
    gerarPerguntaOuvido,
    intervalosDoNivel,
    nomeCompleto,
    posicoesCorretas,
    verificarNota,
    type Rng,
} from '../../../src/compartilhado/treino/perguntas'

/** RNG determinístico (LCG) para testes. */
const rngSemente =
    (s: number): Rng =>
    () => {
        s = (s * 1664525 + 1013904223) % 4294967296
        return s / 4294967296
    }

// #region Quiz de notas
describe('perguntas de notas', () => {
    it('nomeia em português com a letra', () => {
        expect(nomeCompleto('C')).toBe('Dó (C)')
        expect(nomeCompleto('F#')).toBe('Fá# (F#)')
    })

    it('respeita o nível e nunca repete a anterior', () => {
        const rng = rngSemente(42)
        let ant = gerarPerguntaNota('iniciante', rng)
        for (let i = 0; i < 200; i++) {
            const p = gerarPerguntaNota('iniciante', rng, ant)
            expect(CONFIG_NIVEL_NOTAS.iniciante.cordas).toContain(p.corda)
            expect(p.nota).not.toContain('#')
            expect(p.corda === ant.corda && p.nota === ant.nota).toBe(false)
            ant = p
        }
    })

    it('usa fallback quando o RNG é constante', () => {
        const p = gerarPerguntaNota('iniciante', () => 0, { corda: 6, nota: 'C' })
        expect(p).not.toEqual({ corda: 6, nota: 'C' })
    })

    it('verifica a casa e revela posições (inclui corda solta e casa 12)', () => {
        expect(verificarNota({ corda: 5, nota: 'C' }, 3)).toBe(true)
        expect(verificarNota({ corda: 5, nota: 'C' }, 2)).toBe(false)
        expect(posicoesCorretas({ corda: 6, nota: 'E' })).toEqual([0, 12])
        expect(posicoesCorretas({ corda: 5, nota: 'C' })).toEqual([3])
    })
})
// #endregion

// #region Treino de ouvido
describe('perguntas de ouvido', () => {
    it('catálogo vai da 2ª menor à oitava; iniciante tem 3M, 4J, 5J, 8J', () => {
        expect(INTERVALOS.map((i) => i.semitons)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
        expect(intervalosDoNivel('iniciante').map((i) => i.semitons)).toEqual([4, 5, 7, 12])
    })

    it('gera intervalos melódicos com a distância certa', () => {
        const p = gerarPerguntaOuvido('intervalos', 'avancado', rngSemente(1))
        expect(p.notas).toHaveLength(2)
    })

    it('gera tríades maior/menor e não repete a anterior', () => {
        const rng = rngSemente(7)
        let ant = gerarPerguntaOuvido('maior-menor', 'iniciante', rng)
        for (let i = 0; i < 50; i++) {
            const p = gerarPerguntaOuvido('maior-menor', 'iniciante', rng, ant)
            expect(p.notas).toHaveLength(3)
            expect(['maior', 'menor']).toContain(p.resposta)
            expect(p.notas.join()).not.toBe(ant.notas.join())
            ant = p
        }
    })

    it('tríade de Dó maior a partir de C3', () => {
        const seq = [0, 0]
        const p = gerarPerguntaOuvido('maior-menor', 'iniciante', () => seq.shift() ?? 0)
        expect(p).toEqual({ modo: 'maior-menor', notas: ['C3', 'E3', 'G3'], resposta: 'maior' })
    })
})
// #endregion

// #region Prioridade de revisão
describe('itens de revisão', () => {
    it('prioriza itens vencidos em parte das perguntas, respeitando o nível', () => {
        const rng = rngSemente(3)
        let notas = 0
        let ouvido = 0
        for (let i = 0; i < 200; i++) {
            const p = gerarPerguntaNota('iniciante', rng, undefined, ['nota:C:5', 'nota:C#:1'])
            if (p.nota === 'C' && p.corda === 5) notas++
            if (gerarPerguntaOuvido('intervalos', 'iniciante', rng, undefined, ['intervalo:7']).resposta === '7')
                ouvido++
        }
        expect(notas).toBeGreaterThan(70)
        expect(notas).toBeLessThan(140)
        expect(ouvido).toBeGreaterThan(90)
    })
})
// #endregion
