import { describe, expect, it } from 'vitest'
import { CURSOS, CURSOS_IDS } from '../../../src/compartilhado/aprendizados/aprendizados'
import { planoDoCurso } from '../../../src/modulos/painel/painel.plano-curso'

describe.each(CURSOS_IDS)('plano do dia de %s', (curso) => {
    const ids = CURSOS[curso].aulas.map((a) => a.id)
    it('primeiro dia: a primeira aula e o ouvido', () => {
        const p = planoDoCurso({ curso, concluidas: [], revisoesHoje: 0 })
        expect(p.map((b) => b.rota)).toEqual([`${CURSOS[curso].rota}/${ids[0]}`, '/praticar/treino'])
    })
    it('quem começou adiante aquece e toca com o que já sabia', () => {
        const p = planoDoCurso({ curso, concluidas: [], inicio: ids[4], revisoesHoje: 0 })
        expect(p.map((b) => b.tipo)).toEqual(['aquecer', 'aprender', 'tocar'])
        expect(p[1]!.rota).toBe(`${CURSOS[curso].rota}/${ids[4]}`)
        expect(new Set(p.map((b) => b.rota)).size).toBe(3)
    })
    it('em qualquer ponto do curso: aprende a próxima e só repete o que já fez', () => {
        for (let n = 1; n <= ids.length; n++) {
            const feitas = ids.slice(0, n)
            const p = planoDoCurso({ curso, concluidas: feitas, revisoesHoje: 2 })
            expect(p.map((b) => b.tipo)).toEqual(['aquecer', 'aprender', 'tocar'])
            expect(new Set(p.map((b) => b.rota)).size).toBe(3)
            expect(p[1]!.rota).toBe(n < ids.length ? `${CURSOS[curso].rota}/${ids[n]}` : '/praticar/treino')
            for (const b of [p[0]!, p[2]!])
                if (b.rota !== '/praticar/treino')
                    expect(feitas).toContain(b.rota.split('/').at(-1)!.replace('#exercicio', ''))
        }
    })
})
