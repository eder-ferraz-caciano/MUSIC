import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import type { OuvinteGolpe, OuvinteTempo, RelogioMetronomo } from '../../../src/compartilhado/metronomo'
import { RITMO_POR_ID, RITMOS, type IdRitmo } from '../../../src/compartilhado/ritmos'
import { levadaSugerida } from '../../../src/modulos/dicionario/dados/levadas'
import { progressions } from '../../../src/modulos/dicionario/dados/progressoes'
import {
    ligarProgressaoAoRelogio,
    PROGRESSAO_PARADA,
    type QuadroProgressao,
} from '../../../src/modulos/dicionario/progressao.sincronia'

// #region Relógio falso: uma colcheia por passo, com a hora em tempos
function montar(id: IdRitmo, quantidade = 3) {
    const tempos = new Set<OuvinteTempo>()
    const golpes = new Set<OuvinteGolpe>()
    const relogio: RelogioMetronomo = {
        aoTempo: (cb) => (tempos.add(cb), () => tempos.delete(cb)),
        aoGolpe: (cb) => (golpes.add(cb), () => golpes.delete(cb)),
        agendarVisual: (fn) => fn(),
    }
    const pedido = { ritmo: id, loop: true }
    const tocadas: { ritmo: IdRitmo; celula: number; acorde: number; hora: number; volta: number }[] = []
    const trocas: IdRitmo[] = []
    let fins = 0
    const quadro = ref<QuadroProgressao>(PROGRESSAO_PARADA)
    const ligacao = ligarProgressaoAoRelogio(
        relogio,
        {
            tocarCelula: (r, e, acorde, hora, volta) =>
                tocadas.push({ ritmo: r.id, celula: e.celula, acorde, hora, volta }),
            aoTrocarRitmo: (r) => trocas.push(r.id),
            aoFim: () => fins++,
        },
        {
            ativo: () => true,
            ritmo: () => RITMO_POR_ID[pedido.ritmo],
            bpm: () => 60,
            quantidade: () => quantidade,
            loop: () => pedido.loop,
        },
        quadro,
    )
    ligacao.reiniciar()
    let n = 0
    const andar = (qtd: number) => {
        for (let i = 0; i < qtd; i++, n++) {
            tempos.forEach((cb) => cb(0, 0, n))
            golpes.forEach((cb) => (cb(0, n), cb(1, n + 0.5)))
        }
    }
    return { pedido, andar, tocadas, trocas, quadro, fins: () => fins }
}
// #endregion

describe('progressão ↔ metrônomo', () => {
    it('um acorde por compasso, com volta contada no loop', () => {
        const { andar, tocadas } = montar('pop')
        andar(4 * 4)
        const inicios = tocadas.filter((t) => t.celula === 0)
        expect(inicios.map((t) => [t.acorde, t.volta, t.hora])).toEqual([
            [0, 0, 0],
            [1, 0, 4],
            [2, 0, 8],
            [0, 1, 12],
        ])
    })

    it('no 2/4 cada acorde dura dois compassos', () => {
        const { andar, tocadas } = montar('samba')
        andar(8)
        expect(tocadas.filter((t) => t.hora < 4).every((t) => t.acorde === 0)).toBe(true)
        expect(tocadas.filter((t) => t.hora >= 4).every((t) => t.acorde === 1)).toBe(true)
    })

    it('levada pedida no meio do compasso entra no compasso seguinte, da primeira célula', () => {
        const { pedido, andar, tocadas, trocas } = montar('pop')
        andar(2)
        pedido.ritmo = 'valsa'
        andar(2)
        expect(trocas).toEqual([])
        andar(4)
        expect(trocas).toEqual(['valsa'])
        const valsa = tocadas.filter((t) => t.ritmo === 'valsa')
        expect(valsa[0]).toMatchObject({ celula: 0, hora: 4, acorde: 1 })
        // 3/4: o acorde seguinte chega 3 tempos depois
        expect(valsa.find((t) => t.acorde === 2)!.hora).toBe(7)
    })

    it('sem loop, para no fim da progressão e não toca mais nada', () => {
        const { pedido, andar, tocadas, fins } = montar('pop', 2)
        pedido.loop = false
        andar(12)
        expect(fins()).toBe(1)
        expect(Math.max(...tocadas.map((t) => t.hora))).toBeLessThan(8)
    })

    it.each(RITMOS.map((r) => r.id))('%s percorre todos os acordes', (id) => {
        const { andar, tocadas } = montar(id, 4)
        andar(40)
        expect(new Set(tocadas.map((t) => t.acorde))).toEqual(new Set([0, 1, 2, 3]))
    })

    it('toda progressão tem uma levada que existe', () => {
        for (const p of progressions) expect(RITMO_POR_ID[levadaSugerida(p)], p.id).toBeDefined()
        const ids = new Set(progressions.map((p) => p.id))
        expect(ids.size).toBe(progressions.length)
    })
})
