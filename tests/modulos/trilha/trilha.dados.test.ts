import { describe, expect, it } from 'vitest'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { BATIDAS } from '../../../src/compartilhado/batidas'
import { diaDaTrilha, idPasso, TRILHA, trilhaDo, xpDoDia } from '../../../src/modulos/trilha/trilha.dados'

// #region Integridade da trilha
describe('dados da trilha', () => {
    it('tem 7 dias em ordem, de 5 a 10 minutos', () => {
        expect(TRILHA.map((d) => d.dia)).toEqual([1, 2, 3, 4, 5, 6, 7])
        for (const d of TRILHA) {
            expect(d.minutos).toBeGreaterThanOrEqual(5)
            expect(d.minutos).toBeLessThanOrEqual(10)
            expect(xpDoDia(d)).toBeGreaterThan(0)
        }
    })

    it('referencia acordes e batidas existentes', () => {
        for (const d of TRILHA)
            for (const p of d.passos) {
                if (p.tipo === 'acorde') expect(chordById[p.acorde]).toBeTruthy()
                if (p.tipo === 'troca') expect(chordById[p.de] && chordById[p.para]).toBeTruthy()
                if (p.tipo === 'batida') {
                    expect(BATIDAS[p.batida]).toBeTruthy()
                    for (const a of p.acordes) expect(chordById[a]).toBeTruthy()
                }
            }
    })

    it('termina na primeira música e violão: G cedo, C depois da música; batida desde o Dia 2', () => {
        expect(diaDaTrilha(7)?.passos.some((p) => p.tipo === 'musica' && p.rota === '/musicas/primeiros-passos')).toBe(
            true,
        )
        const acordes = (dia: number) =>
            diaDaTrilha(dia)!.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : []))
        expect(acordes(2)).toEqual(['Em', 'Am'])
        expect(acordes(3)).toEqual(['G'])
        expect(acordes(4)).toEqual(['A', 'D', 'E'])
        expect(TRILHA.flatMap((d) => d.passos).some((p) => p.tipo === 'acorde' && p.acorde === 'C')).toBe(false)
        expect(diaDaTrilha(2)?.passos.some((p) => p.tipo === 'batida' && p.batida === 'quatro-baixo')).toBe(true)
        // O ensaio do Dia 6 só usa os acordes da música
        const ensaio = diaDaTrilha(6)!.passos.flatMap((p) => (p.tipo === 'batida' ? p.acordes : []))
        expect(ensaio.every((a) => a === 'Em' || a === 'G')).toBe(true)
        // "Dois compassos de cada, como na música"
        expect(
            diaDaTrilha(6)!
                .passos.flatMap((p) => (p.tipo === 'batida' ? [p.acordes] : []))
                .at(-1),
        ).toEqual(['Em', 'Em', 'G', 'G'])
        // Dias 5 e 6 têm ritmo medido, não só autoavaliação
        expect(diaDaTrilha(5)?.passos.some((p) => p.tipo === 'ritmo')).toBe(true)
        expect(diaDaTrilha(6)?.passos.some((p) => p.tipo === 'ritmo')).toBe(true)
        expect(idPasso(3, 2)).toBe('d3-2')
        expect(diaDaTrilha(8)).toBeUndefined()
    })
})
// #endregion

describe('trilha de guitarra', () => {
    it('tem 7 dias com power chords nos dias 2 e 3, e todos os acordes existem', () => {
        const g = trilhaDo('guitarra')
        expect(g.map((d) => d.dia)).toEqual([1, 2, 3, 4, 5, 6, 7])
        const acordes = (dia: number) =>
            diaDaTrilha(dia, 'guitarra')!.passos.flatMap((p) => (p.tipo === 'acorde' ? [p.acorde] : []))
        expect(acordes(2)).toEqual(['E5', 'A5'])
        expect(acordes(3)).toEqual(['G5', 'C5'])
        for (const p of g.flatMap((d) => d.passos)) if (p.tipo === 'acorde') expect(chordById[p.acorde]).toBeDefined()
        expect(JSON.stringify(g)).not.toMatch(/viol[ãa]o/i)
    })
})

describe('canhoto', () => {
    it('a postura do Dia 1 fala da perna esquerda', async () => {
        const { diaLateralizado } = await import('../../../src/modulos/trilha/trilha.dados')
        const t = diaLateralizado(diaDaTrilha(1)!, true)
            .passos.flatMap((p) => p.texto)
            .join(' ')
        expect(t).toContain('perna esquerda')
        expect(t).toContain('mão direita')
    })

    it('escreve os acordes dos textos na notação do aluno, sem sobrar marca', () => {
        const passo = (n: 'letras' | 'solfejo') => diaDaTrilha(6, 'violao', n)!.passos[1]!
        expect(passo('letras').titulo).toBe('Em → G no metrônomo lento')
        expect(passo('solfejo').titulo).toBe('Mim → Sol no metrônomo lento')
        expect(diaDaTrilha(3, 'violao', 'solfejo')!.passos[0]!.titulo).toBe('Sol Maior')
        for (const i of ['violao', 'guitarra'] as const)
            for (const n of ['letras', 'solfejo'] as const)
                expect(JSON.stringify(trilhaDo(i, n))).not.toMatch(/\{[A-G]/)
    })
})
