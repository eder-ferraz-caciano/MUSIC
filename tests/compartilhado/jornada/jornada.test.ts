import { describe, expect, it } from 'vitest'
import {
    diaAtual as _diaAtual,
    diaLiberado as _diaLiberado,
    diasAntesDe,
    diasVencidos,
    lerJornada as _ler,
} from '../../../src/compartilhado/jornada/jornada'
import {
    avaliarConquistas,
    conquistasRecentes,
    diaAtual,
    diaLiberado,
    fraseSabe,
    lerJornada,
    progressoNivel,
    trocasPorMinuto,
    xpMinimoDoNivel,
    type ContextoConquistas,
} from '../../../src/compartilhado/jornada/jornada'

// #region Regras puras da jornada
const ctx = (p: Partial<ContextoConquistas> = {}): ContextoConquistas => ({
    acordes: 0,
    musicas: 0,
    diasSeguidos: 0,
    melhorTroca: 0,
    afinou: false,
    diasConcluidos: 0,
    ...p,
})

describe('jornada', () => {
    it('lê tolerando lixo', () => {
        expect(lerJornada('{oops').xp).toBe(0)
        expect(lerJornada('[1]').acordes).toEqual([])
        const d = lerJornada(
            '{"xp":-3,"diasConcluidos":[1,1,9,"x"],"acordes":["Em","Em",3],"recordesTroca":{"G→C":12,"x":"a"},"afinou":true,"conquistas":{"afinou":"2026-01-01","y":4}}',
        )
        expect(d.xp).toBe(0)
        expect(d.diasConcluidos).toEqual([1])
        expect(d.acordes).toEqual(['Em'])
        expect(d.recordesTroca).toEqual({ 'G→C': 12 })
        expect(d.afinou).toBe(true)
        expect(d.conquistas).toEqual({ afinou: '2026-01-01' })
    })

    it('curva de níveis: n → n+1 custa 100·n', () => {
        expect(xpMinimoDoNivel(1)).toBe(0)
        expect(xpMinimoDoNivel(2)).toBe(100)
        expect(xpMinimoDoNivel(3)).toBe(300)
        expect(progressoNivel(0)).toEqual({ nivel: 1, atual: 0, necessario: 100 })
        expect(progressoNivel(99).nivel).toBe(1)
        expect(progressoNivel(150)).toEqual({ nivel: 2, atual: 50, necessario: 200 })
        expect(progressoNivel(300).nivel).toBe(3)
    })

    it('avalia conquistas pelo contexto', () => {
        expect(avaliarConquistas(ctx())).toEqual([])
        const ids = avaliarConquistas(ctx({ acordes: 5, diasSeguidos: 3, melhorTroca: 20, afinou: true, musicas: 1 }))
        expect(ids).toEqual(
            expect.arrayContaining(['acorde-1', 'acordes-5', 'seguidos-3', 'trocas-20', 'afinou', 'musica-1']),
        )
        expect(avaliarConquistas(ctx({ melhorTroca: 19 }))).not.toContain('trocas-20')
    })

    it('ordena conquistas recentes', () => {
        const r = conquistasRecentes({ afinou: '2026-01-01', 'acorde-1': '2026-01-03', x: '2026-01-04' })
        expect(r.map((c) => c.id)).toEqual(['acorde-1', 'afinou'])
    })

    it('libera dias sem bloquear revisão', () => {
        expect(diaLiberado(1, [])).toBe(true)
        expect(diaLiberado(2, [])).toBe(false)
        expect(diaLiberado(2, [1])).toBe(true)
        expect(diaAtual([])).toBe(1)
        expect(diaAtual([1, 2])).toBe(3)
        expect(diaAtual([1, 2, 3, 4, 5, 6, 7])).toBe(7)
    })

    it('frase e trocas por minuto', () => {
        expect(fraseSabe(1, 0)).toBe('Você já sabe 1 acorde e 0 músicas')
        expect(fraseSabe(5, 1)).toBe('Você já sabe 5 acordes e 1 música')
        expect(trocasPorMinuto(10, 30)).toBe(20)
        expect(trocasPorMinuto(3, 0)).toBe(0)
    })
})
// #endregion

// #region Dias pulados pelo diagnóstico

describe('dias pulados pelo diagnóstico', () => {
    it('diasAntesDe lista 1..dia-1, limitado à trilha', () => {
        expect(diasAntesDe(1)).toEqual([])
        expect(diasAntesDe(4)).toEqual([1, 2, 3])
        expect(diasAntesDe(99)).toEqual([1, 2, 3, 4, 5, 6, 7])
    })
    it('pulados liberam o dia seguinte e movem o dia atual', () => {
        const v = diasVencidos({ diasConcluidos: [], diasPulados: [1, 2, 3] })
        expect(_diaLiberado(4, v)).toBe(true)
        expect(_diaAtual(v)).toBe(4)
    })
    it('lê e filtra diasPulados salvos', () => {
        expect(_ler('{"diasPulados":[1,2,99,"x"]}').diasPulados).toEqual([1, 2])
    })
})
// #endregion
