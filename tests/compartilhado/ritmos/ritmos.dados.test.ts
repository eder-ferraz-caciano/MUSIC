import { describe, expect, it } from 'vitest'
import { RITMOS, compassosDoPadrao, ritmoPorId, temposDoPadrao } from '../../../src/compartilhado/ritmos'
import { lerGolpes } from '../../../src/compartilhado/ritmos/notacao'
import { temposDoCompasso } from '../../../src/compartilhado/metronomo-calculo'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { vozDoAcorde } from '../../../src/modulos/dicionario/dicionario.voz'

// #region Coerência dos dados

describe.each(RITMOS.map((r) => [r.id, r] as const))('ritmo %s', (_id, r) => {
    it('padrão fecha compassos inteiros e a banda usa a mesma grade', () => {
        expect(Number.isInteger(compassosDoPadrao(r))).toBe(true)
        expect(temposDoPadrao(r) % temposDoCompasso(r.compasso)).toBe(0)
        for (const linha of Object.values(r.banda)) expect(linha).toHaveLength(r.golpes.length)
        expect(r.banda.bumbo).toMatch(/^[Xx-]+$/)
        expect(r.banda.caixa).toMatch(/^[XxAa-]+$/)
        expect(r.banda.chimbal).toMatch(/^[XxOoCc-]+$/)
        expect(r.banda.baixo).toMatch(/^[RQ-]+$/)
    })

    it('acordes existem e têm voz; a progressão fecha com o padrão', () => {
        for (const a of r.progressao.acordes) {
            expect(chordById[a], a).toBeDefined()
            expect(vozDoAcorde(a), a).not.toBeNull()
        }
        const compassos = r.progressao.acordes.length * r.progressao.compassosPorAcorde
        expect(compassos % compassosDoPadrao(r)).toBe(0)
    })

    it('tem textos e andamento dentro do metrônomo', () => {
        expect(r.dicas.length).toBeGreaterThanOrEqual(3)
        expect(r.sentir && r.resumo).toBeTruthy()
        expect(r.bpm).toBeGreaterThanOrEqual(40)
        expect(r.bpm).toBeLessThanOrEqual(220)
    })
})

// #endregion

// #region Estilos pedidos e fidelidade das levadas

const acentos = (id: string) => ritmoPorId(id)!.golpes.flatMap((g, i) => (g.acento ? [i] : []))
const quando = (id: string, teste: (acao: string) => boolean) =>
    ritmoPorId(id)!.golpes.flatMap((g, i) => (teste(g.acao) ? [i] : []))

describe('conjunto de ritmos', () => {
    it('cobre os estilos pedidos, do mais fácil ao mais difícil', () => {
        const pedidos = ['samba', 'bossa-nova', 'baiao', 'xote', 'forro', 'sertanejo', 'mpb', 'pagode', 'axe']
        const mundo = ['pop-rock', 'balada', 'reggae', 'blues-shuffle', 'country', 'funk', 'valsa', 'seis-por-oito']
        for (const id of [...pedidos, ...mundo]) expect(ritmoPorId(id), id).toBeDefined()
        const niveis = RITMOS.map((r) => r.nivel)
        expect(niveis).toEqual([...niveis].sort())
        expect(new Set(RITMOS.map((r) => r.id)).size).toBe(RITMOS.length)
    })

    it('levadas fiéis: baião, bossa, samba, axé, reggae e shuffle', () => {
        // Baião: baixo no 1 e na última semicolcheia do 1º tempo, nada no 2
        expect(quando('baiao', (a) => a.startsWith('polegar'))).toEqual([0, 3])
        // Bossa: polegar em todos os tempos, dedos sincopados
        expect(quando('bossa-nova', (a) => a.includes('polegar') || a.startsWith('alternado'))).toEqual([0, 4, 8, 12])
        expect(quando('bossa-nova', (a) => a.includes('dedos'))).toEqual([0, 3, 6, 10, 13])
        // Samba: teleco-teco nos dedos
        expect(quando('samba', (a) => a.includes('dedos'))).toEqual([0, 2, 4, 5, 7, 9, 11, 12, 14])
        expect(acentos('axe')).toEqual([0, 3, 6, 10, 13])
        // Reggae: nada no tempo, tudo no contratempo
        expect(quando('reggae', (a) => a !== 'passa')).toEqual([1, 3, 5, 7])
        expect(ritmoPorId('blues-shuffle')!.suingue).toBeCloseTo(2 / 3)
        expect(ritmoPorId('blues-shuffle')!.progressao.acordes).toHaveLength(12)
    })

    it('reggae e funk usam acordes sem corda solta (dá para calar relaxando a mão)', () => {
        for (const id of ['reggae', 'funk'])
            for (const a of ritmoPorId(id)!.progressao.acordes)
                expect(
                    chordById[a]!.positions.every((p) => p.fret > 0),
                    a,
                ).toBe(true)
    })

    it('notação desconhecida é recusada', () => {
        expect(() => lerGolpes('B w')).toThrow()
        expect(lerGolpes("B!' | .")).toEqual([
            { acao: 'baixo', acento: true, curto: true },
            { acao: 'passa', acento: false, curto: false },
        ])
    })
})

// #endregion
