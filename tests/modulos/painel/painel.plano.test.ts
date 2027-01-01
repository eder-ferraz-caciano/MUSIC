import { describe, expect, it } from 'vitest'
import { jornadaVazia } from '../../../src/compartilhado/jornada/jornada'
import { MUSICAS } from '../../../src/modulos/musicas/musicas.dados'
import { minutosDoPlano, planoDoDia, trocaMaisFraca } from '../../../src/modulos/painel/painel.plano'
import { TRILHA, trilhaDo } from '../../../src/modulos/trilha/trilha.dados'
import { acordesEnsinados, palmMuteEnsinado } from '../../../src/modulos/painel/painel.plano'
import { RIFFS_GUITARRA, lerNotacao } from '../../../src/modulos/licoes/guitarra/guitarra.riffs'
import { musicaNoInstrumento } from '../../../src/modulos/musicas/musicas.instrumento'

// #region Plano do dia adaptativo
const base = { trilha: TRILHA, musicas: MUSICAS, revisoesHoje: 0 }

describe('plano do dia', () => {
    it('iniciante: afinar → Dia 1 → corda solta (nenhum acorde ensinado ainda)', () => {
        const [aquecer, aprender, tocar] = planoDoDia({ ...base, jornada: jornadaVazia() })
        expect(aquecer!.rota).toBe('/praticar/afinador')
        expect(aprender!.rota).toBe('/trilha/dia/1')
        expect(tocar!.titulo).toBe('Corda solta no tempo')
    })

    it.each(['violao', 'guitarra'] as const)(
        '%s: em cada dia, o bloco Tocar usa só acordes já ensinados',
        (instrumento) => {
            const trilha = trilhaDo(instrumento)
            for (const d of trilha) {
                const jornada = {
                    ...jornadaVazia(),
                    diasConcluidos: trilha.filter((x) => x.dia < d.dia).map((x) => x.dia),
                }
                const e = { ...base, trilha, jornada, instrumento }
                const ensinados = acordesEnsinados(e)
                const tocar = planoDoDia(e)[2]!
                const riff = RIFFS_GUITARRA.find((r) => tocar.titulo === `Riff: ${r.titulo}`)
                const musica = MUSICAS.find((m) => tocar.rota.startsWith(`/musicas/${m.id}?`))
                const usados = riff
                    ? lerNotacao(riff.notacao).flatMap((g) => (g.acorde ? [g.acorde] : []))
                    : musica
                      ? musicaNoInstrumento(musica, instrumento).acordes
                      : []
                for (const a of usados) expect(ensinados.has(a), `Dia ${d.dia}: ${a}`).toBe(true)
                if (riff && lerNotacao(riff.notacao).some((g) => g.abafado))
                    expect(palmMuteEnsinado(e), `Dia ${d.dia}: abafado antes do palm mute`).toBe(true)
                if (d.dia === 1) expect(tocar.titulo).toBe('Corda solta no tempo')
                // Nada do próprio dia (ainda não aprendido) entra no Tocar
                const deHoje = d.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : []))
                const anteriores = trilha
                    .filter((x) => x.dia < d.dia)
                    .flatMap((x) => x.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : [])))
                for (const a of usados)
                    if (deHoje.includes(a)) expect(anteriores, `Dia ${d.dia}: ${a} é de hoje`).toContain(a)
            }
        },
    )

    it('aquece na troca mais recente da trilha, não na de pior recorde', () => {
        const trocas = TRILHA.flatMap((d) =>
            d.passos.flatMap((p) => (p.tipo === 'troca' ? [{ dia: d.dia, par: `${p.de}→${p.para}` }] : [])),
        )
        const antiga = trocas[0]!
        const recente = trocas.at(-1)!
        const jornada = { ...jornadaVazia(), recordesTroca: { [antiga.par]: 8, [recente.par]: 20 } }
        const [aquecer] = planoDoDia({ ...base, jornada })
        expect(aquecer!.titulo).toContain(recente.par)
        expect(aquecer!.detalhe).toContain('23')
        // A rota leva ao primeiro dia que treina esse par
        expect(aquecer!.rota).toBe(`/trilha/dia/${trocas.find((t) => t.par === recente.par)!.dia}`)
        // Abre já no cronômetro dessa troca, não no primeiro passo do dia
        const passo = TRILHA.find((d) => aquecer!.rota.endsWith(`/${d.dia}`))!.passos[
            Number(aquecer!.query!.passo) - 1
        ]!
        expect(passo.tipo === 'troca' && `${passo.de}→${passo.para}`).toBe(recente.par)
        expect(trocaMaisFraca({})).toBeNull()
    })

    it('guitarra no Dia 3: riff aberto com E5 e A5 (sem abafado)', () => {
        const trilha = trilhaDo('guitarra')
        const jornada = { ...jornadaVazia(), diasConcluidos: [1, 2] }
        const tocar = planoDoDia({ ...base, trilha, jornada, instrumento: 'guitarra' })[2]!
        expect(tocar.titulo).toBe('Riff: Mi e Lá abertos')
    })

    it('dias pulados pelo diagnóstico: aprende o dia do ponto de partida e mede a troca pulada', () => {
        const jornada = { ...jornadaVazia(), diasPulados: [1, 2, 3] }
        const [aquecer, aprender] = planoDoDia({ ...base, jornada })
        expect(aprender!.rota).toBe('/trilha/dia/4')
        expect(aquecer!.rota).toMatch(/^\/trilha\/dia\/[1-3]$/)
        expect(aquecer!.detalhe).toContain('pulou')
    })

    it('guitarra: afina "a guitarra" e, no Dia 1, toca corda solta', () => {
        const [aquecer, , tocar] = planoDoDia({ ...base, jornada: jornadaVazia(), instrumento: 'guitarra' })
        expect(aquecer!.titulo).toBe('Afinar a guitarra')
        expect(tocar!.titulo).toBe('Corda solta no tempo')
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

describe('notação no plano', () => {
    it('riff, troca e música saem na notação do aluno, sem marcas', () => {
        const jornada = { ...jornadaVazia(), diasConcluidos: [1, 2, 3], recordesTroca: { 'E5→A5': 20 } }
        const plano = (notacao: 'letras' | 'solfejo') =>
            JSON.stringify(
                planoDoDia({
                    ...base,
                    jornada,
                    trilha: trilhaDo('guitarra', notacao),
                    instrumento: 'guitarra',
                    notacao,
                }),
            )
        expect(plano('solfejo')).toContain('Troca Mi5→Lá5')
        expect(plano('solfejo')).not.toMatch(/\b[A-G]5\b|\{[A-G]/)
        expect(plano('letras')).toContain('Troca E5→A5')
        expect(plano('letras')).not.toMatch(/\{[A-G]/)
    })
})
