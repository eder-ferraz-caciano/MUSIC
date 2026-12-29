import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { OuvinteGolpe, OuvinteTempo, RelogioMetronomo } from '../../../src/compartilhado/metronomo'
import { RITMO_POR_ID, type IdRitmo } from '../../../src/compartilhado/ritmos'
import { musicaPorId } from '../../../src/modulos/musicas/musicas.dados'
import { criarPlayerMusica, planificar } from '../../../src/modulos/musicas/musicas.player'
import {
    deveAcompanhar,
    ligarPlayerAoRelogio,
    quadroDoPlayer,
    type QuadroVisual,
} from '../../../src/modulos/musicas/musicas.sincronia'

// #region Metrônomo falso: dispara tempo e golpes como o Transport faria

function criarRelogioFalso(tempos: number) {
    const ouvintesTempo = new Set<OuvinteTempo>()
    const ouvintesGolpe = new Set<OuvinteGolpe>()
    const desenhos: { hora: number; fn: () => void }[] = []
    let colcheia = 0
    const relogio: RelogioMetronomo = {
        aoTempo: (cb) => (ouvintesTempo.add(cb), () => ouvintesTempo.delete(cb)),
        aoGolpe: (cb) => (ouvintesGolpe.add(cb), () => ouvintesGolpe.delete(cb)),
        agendarVisual: (fn, hora) => desenhos.push({ hora, fn }),
    }
    /** Avança uma colcheia; no tempo chama aoTempo com a hora do áudio. */
    const colcheiaSeguinte = () => {
        const hora = colcheia * 0.25
        const golpe = colcheia % (tempos * 2)
        if (golpe % 2 === 0) ouvintesTempo.forEach((cb) => cb(golpe / 2, Math.floor(colcheia / (tempos * 2)), hora))
        ouvintesGolpe.forEach((cb) => cb(golpe, hora))
        colcheia++
    }
    const tempo = (n = 1) => {
        for (let i = 0; i < n * 2; i++) colcheiaSeguinte()
    }
    const desenhar = () => desenhos.splice(0).forEach((d) => d.fn())
    return { relogio, tempo, desenhar, desenhos, ouvintesTempo }
}

function montar(opcoes: { acompanhar?: boolean; ritmo?: IdRitmo } = {}) {
    const musica = musicaPorId('primeiros-passos')!
    const player = criarPlayerMusica(musica)
    const falso = criarRelogioFalso(musica.compasso)
    const celulas: { celula: number; acorde: string; hora: number }[] = []
    const fins: boolean[] = []
    const visual = ref<QuadroVisual>(quadroDoPlayer(player))
    const cancelar = ligarPlayerAoRelogio(
        player,
        falso.relogio,
        { tocarCelula: (e, acorde, hora) => celulas.push({ celula: e.celula, acorde, hora }) },
        {
            ritmo: () => RITMO_POR_ID[opcoes.ritmo ?? 'primeira-batida'],
            mixagem: () => ({ violao: opcoes.acompanhar ?? true, banda: false }),
            aoFim: (i) => fins.push(i),
        },
        visual,
    )
    return { musica, player, falso, celulas, fins, visual, cancelar, total: planificar(musica).length }
}

// #endregion

describe('ligação metrônomo ↔ cifra', () => {
    it('N tempos geram N avanços do estado lógico, sem perder nenhum (mesmo sem desenhar)', () => {
        const { player, falso, musica } = montar()
        player.iniciar()
        // contagem (1 compasso) + 3 compassos inteiros, sem nenhum Draw (aba em segundo plano)
        falso.tempo(musica.compasso + musica.compasso * 3)
        expect(player.contagem.value).toBe(0)
        expect(player.indice.value).toBe(2)
        expect(player.tempoNoCompasso.value).toBe(musica.compasso - 1)
    })

    it('a levada começa depois da contagem e toca cada célula na hora da sua colcheia', () => {
        const { player, falso, musica, celulas } = montar()
        player.iniciar()
        falso.tempo(musica.compasso * 2)
        expect(celulas.map((c) => c.celula)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
        expect(celulas.map((c) => c.hora)).toEqual([2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75])
        expect(celulas[0]!.acorde).toBe(player.plano[0]!.acorde)
    })

    it('ritmo 2/4 em semicolcheias cabe duas vezes no compasso 4/4', () => {
        const { player, falso, musica, celulas } = montar({ ritmo: 'baiao' })
        player.iniciar()
        falso.tempo(musica.compasso * 2)
        expect(celulas.map((c) => c.celula)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7])
    })

    it('loop: padrão de dois compassos recomeça junto com o trecho', () => {
        const { player, falso, musica, celulas } = montar({ ritmo: 'samba' })
        player.irPara(1)
        player.loop.value = { inicio: 1, fim: 1 }
        player.iniciar()
        falso.tempo(musica.compasso * 3)
        expect([celulas[0]!.celula, celulas[16]!.celula]).toEqual([0, 0])
    })

    it('sem acompanhamento (ex.: microfone ligado) não toca acorde', () => {
        const { player, falso, celulas } = montar({ acompanhar: false })
        player.iniciar()
        falso.tempo(12)
        expect(celulas).toHaveLength(0)
    })

    it('a tela muda só quando o desenho agendado roda, no horário do áudio', () => {
        const { player, falso, musica, visual } = montar()
        player.iniciar()
        falso.tempo(musica.compasso + 1)
        expect(visual.value.tempoNoCompasso).toBe(-1)
        const horas = falso.desenhos.map((d) => d.hora)
        expect(horas).toContain(musica.compasso * 0.5)
        falso.desenhar()
        expect(visual.value).toMatchObject({ indice: 0, tempoNoCompasso: 0, contagem: 0, golpe: 1 })
    })

    it('mesmo compasso com o mesmo acorde dispara de novo (conta tempos, não valores)', () => {
        const { player, falso, musica, celulas } = montar()
        player.iniciar()
        falso.tempo(musica.compasso * 5)
        expect(celulas.filter((c) => c.celula === 0)).toHaveLength(4)
    })

    it('golpe da batida: -1 na contagem, índice da colcheia depois', () => {
        const { player, falso, musica, visual } = montar()
        player.iniciar()
        falso.tempo(musica.compasso)
        falso.desenhar()
        expect(visual.value.golpe).toBe(-1)
        falso.tempo(1)
        falso.desenhar()
        expect(visual.value.golpe).toBe(1)
    })

    it('fim: avisa com inteira=true quando percorre tudo do início', () => {
        const { player, falso, musica, fins, total } = montar()
        player.iniciar()
        falso.tempo(musica.compasso * (total + 1) + 1)
        expect(fins).toEqual([true])
        expect(player.tocando.value).toBe(false)
    })

    it('fim depois de pular para o meio não conta', () => {
        const { player, falso, musica, fins, total } = montar()
        player.irPara(total - 1)
        player.iniciar()
        // contagem + último compasso + o tempo que encerra
        falso.tempo(musica.compasso * 2 + 1)
        expect(fins).toEqual([false])
    })

    it('cancelador remove as assinaturas', () => {
        const { falso, cancelar } = montar()
        cancelar()
        expect(falso.ouvintesTempo.size).toBe(0)
    })
})

describe('acompanhamento com microfone', () => {
    it('microfone ligado silencia o acompanhamento', () => {
        expect(deveAcompanhar(true, false)).toBe(true)
        expect(deveAcompanhar(true, true)).toBe(false)
        expect(deveAcompanhar(false, false)).toBe(false)
    })
})
