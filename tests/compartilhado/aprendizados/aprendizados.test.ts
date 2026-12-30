import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import {
    aulaPorId,
    aulaSeguinte,
    CURSOS,
    lerAprendizados,
    mesclarAprendizados,
} from '../../../src/compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../src/compartilhado/aprendizados/aprendizados.estado'
import { useJornada } from '../../../src/compartilhado/jornada/jornada.estado'

describe('dados salvos', () => {
    it.each([null, '', 'x', 'null', '[]', '{"concluidas":7,"voz":"a"}'])('tolera %s', (bruto) => {
        expect(lerAprendizados(bruto).concluidas).toEqual({ teclado: [], vozes: [] })
    })
    it('descarta aula desconhecida, naipe inválido e extensão ao contrário', () => {
        const d = lerAprendizados(
            '{"concluidas":{"teclado":["acordes","x","teclas"]},"voz":{"naipe":"rei","extensao":{"grave":70,"aguda":50}}}',
        )
        expect(d.concluidas.teclado).toEqual(['teclas', 'acordes'])
        expect(d.voz).toEqual({ naipe: undefined })
    })
    it('unir abas não desfaz aula e fica com a voz mais recente', () => {
        const a = lerAprendizados('{"concluidas":{"vozes":["coral"]},"voz":{"naipe":"tenor"}}')
        const b = lerAprendizados('{"concluidas":{"vozes":["afinacao"]},"voz":{"naipe":"baixo"}}')
        const m = mesclarAprendizados(a, b)
        expect(m.concluidas.vozes.sort()).toEqual(['afinacao', 'coral'])
        expect(m.voz.naipe).toBe('baixo')
    })
})

describe('progresso das aulas', () => {
    beforeEach(() => setActivePinia(createPinia()))
    it('anda pelas aulas e conta XP uma vez só', () => {
        const a = useAprendizados()
        const { aulas } = CURSOS.teclado
        expect(a.proximaAula('teclado')!.id).toBe(aulas[0]!.id)
        a.concluirAula('teclado', aulas[0]!.id)
        a.concluirAula('teclado', aulas[0]!.id)
        expect(a.totalConcluidas('teclado')).toBe(1)
        expect(useJornada().dados.xp).toBe(20)
        expect(useJornada().diasSeguidos).toBe(1)
        expect(a.proximaAula('teclado')!.id).toBe(aulas[1]!.id)
        aulas.forEach((x) => a.concluirAula('teclado', x.id))
        expect(a.cursoConcluido('teclado')).toBe(true)
        expect(a.proximaAula('teclado')).toBeUndefined()
        expect(a.totalConcluidas('vozes')).toBe(0)
    })
    it('quem já sabe começa adiante; as anteriores ficam para o fim', () => {
        const a = useAprendizados()
        a.comecarEm('teclado', 'duas-maos')
        expect(a.proximaAula('teclado')!.id).toBe('duas-maos')
        a.concluirAula('teclado', 'duas-maos')
        expect(a.proximaAula('teclado')!.id).toBe('escalas')
        a.concluirAula('teclado', 'escalas')
        expect(a.proximaAula('teclado')!.id).toBe('teclas')
        expect(lerAprendizados('{"inicio":{"vozes":"coral","teclado":"x"}}').inicio).toEqual({ vozes: 'coral' })
    })
    it('endereço desconhecido abre a primeira aula; a última não tem seguinte', () => {
        expect(aulaPorId('vozes', 'nada').id).toBe('respiracao')
        expect(aulaSeguinte('vozes', 'segunda-voz')).toBeUndefined()
        expect(aulaSeguinte('vozes', 'respiracao')!.id).toBe('afinacao')
    })
})
