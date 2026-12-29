import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { OuvinteGolpe, OuvinteTempo, RelogioMetronomo } from '../../../src/compartilhado/metronomo'
import { temposDoCompasso } from '../../../src/compartilhado/metronomo-calculo'
import { RITMO_POR_ID, type IdRitmo } from '../../../src/compartilhado/ritmos'
import { ligarRitmoAoRelogio, QUADRO_PARADO, type ModoRitmo } from '../../../src/modulos/ritmos/ritmos.sincronia'

// #region Relógio falso: uma colcheia por passo, com a hora em tempos

function montar(id: IdRitmo, modo: ModoRitmo = 'ouvir') {
    const ritmo = RITMO_POR_ID[id]
    const tempos = new Set<OuvinteTempo>()
    const golpes = new Set<OuvinteGolpe>()
    const relogio: RelogioMetronomo = {
        aoTempo: (cb) => (tempos.add(cb), () => tempos.delete(cb)),
        aoGolpe: (cb) => (golpes.add(cb), () => golpes.delete(cb)),
        agendarVisual: (fn) => fn(),
    }
    const plano = { modo, alvo: 60, inicio: 0.75, recomecos: 0 }
    const tocadas: { celula: number; acorde: string; hora: number }[] = []
    const bpms: number[] = []
    let comecou = 0
    const quadro = ref(QUADRO_PARADO)
    const ligacao = ligarRitmoAoRelogio(
        ritmo,
        relogio,
        {
            tocarCelula: (e, acorde, hora) => tocadas.push({ celula: e.celula, acorde, hora }),
            aoComecar: () => comecou++,
            definirBpm: (b) => bpms.push(b),
        },
        { ativo: () => true, plano: () => plano },
        quadro,
    )
    ligacao.reiniciar()
    let n = 0
    const n2 = temposDoCompasso(ritmo.compasso) * 2
    const andar = (qtd: number) => {
        for (let i = 0; i < qtd * 2; i++, n++) {
            if (n % 2 === 0) tempos.forEach((cb) => cb((n % n2) / 2, Math.floor(n / n2), n / 2))
            golpes.forEach((cb) => cb(n % n2, n / 2))
        }
    }
    return { plano, andar, tocadas, bpms, quadro, ligacao, golpes, comecou: () => comecou }
}

// #endregion

describe('ritmo ↔ metrônomo', () => {
    it('conta 4 tempos no 2/4 em silêncio e entra na primeira célula', () => {
        const { andar, tocadas, quadro, comecou } = montar('baiao')
        expect(quadro.value.contagem).toBe(4)
        andar(3)
        expect(quadro.value).toMatchObject({ contagem: 2, celula: -1 })
        expect(comecou()).toBe(0)
        andar(1)
        expect(quadro.value.contagem).toBe(1)
        expect([tocadas.length, comecou()]).toEqual([0, 1])
        andar(1)
        expect(tocadas[0]).toEqual({ celula: 0, acorde: 'D', hora: 4 })
        expect(quadro.value.contagem).toBe(0)
    })

    it('a progressão troca no compasso certo e dá a volta', () => {
        const { andar, tocadas } = montar('valsa')
        andar(3 + 3 * 5)
        expect(tocadas.filter((t) => t.celula === 0).map((t) => t.acorde)).toEqual(['G', 'C', 'D7', 'G', 'G'])
    })

    it('shuffle atrasa a segunda colcheia no áudio (60 bpm: 1 tempo = 1 s)', () => {
        const { andar, tocadas } = montar('blues-shuffle')
        andar(5)
        expect(tocadas[1]!.hora).toBeCloseTo(4 + 2 / 3)
    })

    it('toque junto acelera até o alvo; ouvir fica no andamento escolhido', () => {
        const junto = montar('pop', 'toque-junto')
        junto.andar(4 + 4 * 40)
        expect(junto.bpms).toEqual([45, 49, 53, 57, 60])
        const ouvir = montar('pop')
        ouvir.andar(40)
        expect(ouvir.bpms).toEqual([60])
    })

    it('toque junto: mudar o alvo não salta; mudar "começar em" recomeça', () => {
        const { andar, bpms, plano } = montar('pop', 'toque-junto')
        andar(4 + 4 * 5)
        plano.alvo = 100
        andar(4 * 4)
        expect(bpms).toEqual([45, 49, 53])
        Object.assign(plano, { inicio: 0.5, recomecos: 1 })
        andar(4 * 5)
        expect(bpms).toEqual([45, 49, 53, 50, 54])
    })

    it('desligar remove as assinaturas', () => {
        const { ligacao, golpes } = montar('pop')
        ligacao.desligar()
        expect(golpes.size).toBe(0)
    })
})
