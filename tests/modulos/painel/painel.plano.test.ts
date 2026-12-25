import { describe, expect, it } from 'vitest'
import { jornadaVazia } from '../../../src/compartilhado/jornada/jornada'
import { MUSICAS } from '../../../src/modulos/musicas/musicas.dados'
import { minutosDoPlano, planoDoDia, trocaMaisFraca } from '../../../src/modulos/painel/painel.plano'
import { TRILHA } from '../../../src/modulos/trilha/trilha.dados'

// #region Plano do dia adaptativo
const base = { trilha: TRILHA, musicas: MUSICAS, revisoesHoje: 0 }

describe('plano do dia', () => {
    it('iniciante: afinar → Dia 1 → música mais fácil em 50%', () => {
        const [aquecer, aprender, tocar] = planoDoDia({ ...base, jornada: jornadaVazia() })
        expect(aquecer!.rota).toBe('/praticar/afinador')
        expect(aprender!.rota).toBe('/trilha/dia/1')
        expect(tocar!.rota).toMatch(/velocidade=50$/)
        expect(MUSICAS.find((m) => tocar!.rota.includes(m.id))!.nivel).toBe(1)
    })

    it('aquece na troca de pior recorde, levando ao dia que a treina', () => {
        const par = TRILHA.flatMap((d) => d.passos).find((p) => p.tipo === 'troca')!
        const chave = (p: typeof par) => (p.tipo === 'troca' ? `${p.de}→${p.para}` : '')
        const jornada = { ...jornadaVazia(), recordesTroca: { [chave(par)]: 12, 'X→Y': 30 } }
        const [aquecer] = planoDoDia({ ...base, jornada })
        expect(aquecer!.titulo).toContain(chave(par))
        expect(aquecer!.detalhe).toContain('15')
        expect(aquecer!.rota).toMatch(/^\/trilha\/dia\/\d$/)
        expect(trocaMaisFraca({})).toBeNull()
    })

    it('dias pulados pelo diagnóstico: aprende o dia do ponto de partida e mede a troca pulada', () => {
        const jornada = { ...jornadaVazia(), diasPulados: [1, 2, 3] }
        const [aquecer, aprender] = planoDoDia({ ...base, jornada })
        expect(aprender!.rota).toBe('/trilha/dia/4')
        expect(aquecer!.rota).toMatch(/^\/trilha\/dia\/[1-3]$/)
        expect(aquecer!.detalhe).toContain('pulou')
    })

    it('guitarra: afina "a guitarra" e toca um riff', () => {
        const [aquecer, , tocar] = planoDoDia({ ...base, jornada: jornadaVazia(), instrumento: 'guitarra' })
        expect(aquecer!.titulo).toBe('Afinar a guitarra')
        expect(tocar!.titulo).toMatch(/^Riff: /)
        expect(tocar!.rota).toBe('/licoes/guitarra#riffs')
    })

    it('com revisões vencidas e sem trocas, aquece no treino', () => {
        expect(planoDoDia({ ...base, revisoesHoje: 3, jornada: jornadaVazia() })[0]!.rota).toBe('/praticar/treino')
    })

    it('prefere música com acordes já aprendidos e avança na trilha', () => {
        const jornada = { ...jornadaVazia(), diasConcluidos: [1, 2], acordes: ['Em', 'Am'] }
        const [, aprender, tocar] = planoDoDia({ ...base, jornada })
        expect(aprender!.rota).toBe('/trilha/dia/3')
        const m = MUSICAS.find((x) => tocar!.rota.includes(`/musicas/${x.id}?`))!
        const conhecidas = MUSICAS.filter((x) => x.acordes.every((a) => jornada.acordes.includes(a)))
        if (conhecidas.length) expect(m.acordes.every((a) => jornada.acordes.includes(a))).toBe(true)
    })

    it('trilha completa leva às lições; sessão fica curta (≤ 20 min)', () => {
        const jornada = { ...jornadaVazia(), diasConcluidos: TRILHA.map((d) => d.dia) }
        const plano = planoDoDia({ ...base, jornada })
        expect(plano[1]!.rota).toBe('/licoes/acordes')
        expect(minutosDoPlano(plano)).toBeLessThanOrEqual(20)
    })
})
// #endregion
