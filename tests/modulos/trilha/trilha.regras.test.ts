import { describe, expect, it } from 'vitest'
import { diaDaTrilha } from '../../../src/modulos/trilha/trilha.dados'
import {
    concluirPassoDaTrilha,
    idMusicaDaRota,
    INTERVALO_MIN_TROCA_MS,
    linkMusica,
    MAX_TROCAS_POR_MINUTO,
    musicaConcluivel,
    resultadoPlausivel,
    rodadaValeRecorde,
    toqueConta,
    trocaConcluivel,
    passoTrocaConcluivel,
    xpGanhoNoDia,
    type JornadaConclusao,
} from '../../../src/modulos/trilha/trilha.regras'

// Store falsa mínima para testar a conclusão
const jornadaFalsa = (musicas: string[] = []) => {
    const passosConcluidos: string[] = []
    const dias: number[] = []
    const j: JornadaConclusao = {
        dados: { musicas, passosConcluidos },
        concluirPasso: (id) => (passosConcluidos.push(id), 0),
        concluirDia: (d) => dias.push(d),
    }
    return { j, dias, passosConcluidos }
}

// #region Música
describe('passo da música', () => {
    it('só é concluível quando a música foi tocada inteira', () => {
        expect(idMusicaDaRota('/musicas/primeiros-passos')).toBe('primeiros-passos')
        expect(musicaConcluivel('/musicas/primeiros-passos', [])).toBe(false)
        expect(musicaConcluivel('/musicas/primeiros-passos', ['primeiros-passos'])).toBe(true)
    })

    it('abre a música em 50%', () => {
        // Do dia da trilha, o fim da música traz de volta
        expect(linkMusica('/musicas/primeiros-passos', '7').query).toEqual({ velocidade: '50', dia: '7' })
        expect(linkMusica('/musicas/primeiros-passos')).toEqual({
            path: '/musicas/primeiros-passos',
            query: { velocidade: '50' },
        })
    })

    it('clicar sem ter tocado não conclui nem dá XP', () => {
        const d7 = diaDaTrilha(7)!
        const { j, passosConcluidos } = jornadaFalsa()
        expect(concluirPassoDaTrilha(j, d7, 1)).toBe('bloqueado')
        expect(passosConcluidos).toEqual([])
    })
})
// #endregion

// #region Troca
describe('treino de troca', () => {
    it('ignora toques mais rápidos que o intervalo mínimo', () => {
        expect(toqueConta(1000, null)).toBe(true)
        expect(toqueConta(1000 + 250, 1000)).toBe(false)
        expect(toqueConta(1000 + INTERVALO_MIN_TROCA_MS, 1000)).toBe(true)
    })

    it('clique em série a cada 300 ms (65/min no QA) não vale recorde', () => {
        // simula 60 s de cliques a cada 300 ms
        let ultima: number | null = null
        let trocas = 0
        let rapidos = 0
        for (let t = 0; t < 60_000; t += 300) {
            if (toqueConta(t, ultima)) {
                ultima = t
                trocas++
            } else rapidos++
        }
        expect(rodadaValeRecorde(trocas, rapidos)).toBe(false)
        expect(rodadaValeRecorde(25, 1)).toBe(true)
        // uma troca por segundo é a meta clássica do treino de 1 minuto: vale
        let u: number | null = null
        let t1 = 0
        let r1 = 0
        for (let t = 0; t < 60_000; t += 1000) {
            if (toqueConta(t, u)) {
                u = t
                t1++
            } else r1++
        }
        expect(rodadaValeRecorde(t1, r1)).toBe(true)
        expect(rodadaValeRecorde(MAX_TROCAS_POR_MINUTO + 1, 0)).toBe(false)
    })

    it('o intervalo mínimo e o teto combinam: 45 por minuto vale, 143 não', () => {
        // a 75 por minuto com a irregularidade da mão (0,6 s entre algumas trocas), nenhum toque é ignorado
        expect(INTERVALO_MIN_TROCA_MS).toBeLessThan((60_000 / 75) * 0.75)
        expect(resultadoPlausivel(45)).toBe(true)
        expect(resultadoPlausivel(143)).toBe(false)
        expect(resultadoPlausivel(MAX_TROCAS_POR_MINUTO)).toBe(true)
        expect(resultadoPlausivel(20)).toBe(true)
    })

    it('clique em série não conclui o passo nem dá XP', () => {
        expect(passoTrocaConcluivel(20, rodadaValeRecorde(20, 0))).toBe(true)
        expect(passoTrocaConcluivel(20, rodadaValeRecorde(20, 30))).toBe(false)
        expect(passoTrocaConcluivel(3, rodadaValeRecorde(3, 0))).toBe(false)
        // clique a 90 por minuto, sem nenhum toque ignorado: não vale nem conclui
        expect(passoTrocaConcluivel(90, rodadaValeRecorde(90, 0))).toBe(false)
    })

    it('exige pelo menos 5 trocas para concluir', () => {
        expect(trocaConcluivel(0)).toBe(false)
        expect(trocaConcluivel(4)).toBe(false)
        expect(trocaConcluivel(5)).toBe(true)
    })
})
// #endregion

// #region XP do dia
describe('XP do dia', () => {
    it('soma os passos concluídos salvos, não só os da sessão', () => {
        const d1 = diaDaTrilha(1)!
        expect(xpGanhoNoDia(d1, [])).toBe(0)
        expect(xpGanhoNoDia(d1, ['d1-0', 'd1-1'])).toBe(d1.passos[0]!.xp + d1.passos[1]!.xp)
        expect(xpGanhoNoDia(d1, ['d2-0'])).toBe(0)
    })
})
// #endregion

describe('ritmo medido na trilha', () => {
    it('só conclui quando a melhor sessão bate a meta', async () => {
        const { ritmoConcluivel } = await import('../../../src/modulos/trilha/trilha.regras')
        expect(ritmoConcluivel(null, 50)).toBe(false)
        expect(ritmoConcluivel(49, 50)).toBe(false)
        expect(ritmoConcluivel(50, 50)).toBe(true)
    })
})

describe('primeiro som', () => {
    it('aceita a 6ª corda solta e a oitava, recusa outra corda', async () => {
        const { acertouPrimeiroSom } = await import('../../../src/modulos/trilha/trilha.regras')
        expect(acertouPrimeiroSom(40)).toBe(true)
        expect(acertouPrimeiroSom(41)).toBe(true)
        expect(acertouPrimeiroSom(52)).toBe(true)
        expect(acertouPrimeiroSom(45)).toBe(false)
    })
})
