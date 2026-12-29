import type { Ref } from 'vue'
import type { RelogioMetronomo } from '../../compartilhado/metronomo'
import { temposDoCompasso } from '../../compartilhado/metronomo-calculo'
import { eventosDaColcheia, type EventoRitmo, type Ritmo } from '../../compartilhado/ritmos'

// #region Contratos

export interface QuadroProgressao {
    /** Célula da levada que soa agora; -1 parado. */
    celula: number
    /** Posição do acorde na progressão; -1 parado. */
    acorde: number
}

export const PROGRESSAO_PARADA: QuadroProgressao = { celula: -1, acorde: -1 }

export interface SomProgressao {
    tocarCelula(ritmo: Ritmo, e: EventoRitmo, acorde: number, hora: number, volta: number): void
    /** A levada pedida começou a valer (sempre no início de um compasso). */
    aoTrocarRitmo(ritmo: Ritmo): void
    /** A progressão acabou (sem loop); chamado no lugar do compasso seguinte. */
    aoFim(): void
}

export interface OpcoesProgressao {
    ativo: () => boolean
    /** Levada pedida: entra no próximo compasso. */
    ritmo: () => Ritmo
    bpm: () => number
    quantidade: () => number
    loop: () => boolean
}

/** Compassos de cada acorde: no 2/4 são dois, para durar o mesmo que um 4/4. */
export const compassosPorAcorde = (r: Ritmo): number => (temposDoCompasso(r.compasso) === 2 ? 2 : 1)

// #endregion

// #region Ligação metrônomo → progressão (tudo no callback de áudio)

export function ligarProgressaoAoRelogio(
    relogio: RelogioMetronomo,
    som: SomProgressao,
    opcoes: OpcoesProgressao,
    visual: Ref<QuadroProgressao>,
) {
    let ritmo = opcoes.ritmo()
    /** Tempo dentro do compasso; negativo antes de começar. */
    let tempo = -1
    /** Tempos desde que a levada atual entrou (o padrão pode ter 2 compassos). */
    let noPadrao = -1
    let compassosNoAcorde = 0
    let acorde = 0
    let volta = 0
    let acabou = false

    const reiniciar = () => {
        ritmo = opcoes.ritmo()
        tempo = noPadrao = -1
        compassosNoAcorde = acorde = volta = 0
        acabou = false
        visual.value = PROGRESSAO_PARADA
    }

    /** Passa ao compasso seguinte: acorde, volta e levada nova. */
    const virarCompasso = () => {
        if (++compassosNoAcorde >= compassosPorAcorde(ritmo)) {
            compassosNoAcorde = 0
            acorde++
        }
        if (acorde >= opcoes.quantidade()) {
            if (!opcoes.loop()) {
                acabou = true
                return som.aoFim()
            }
            acorde = 0
            volta++
        }
        const pedido = opcoes.ritmo()
        if (pedido === ritmo) return
        ritmo = pedido
        noPadrao = 0
        // Levada nova começa com o acorde: sem sobra do compasso anterior
        compassosNoAcorde = 0
        som.aoTrocarRitmo(ritmo)
    }

    const semTempo = relogio.aoTempo(() => {
        if (!opcoes.ativo() || acabou) return
        noPadrao++
        if (++tempo < temposDoCompasso(ritmo.compasso)) return
        tempo = 0
        virarCompasso()
    })

    const semGolpe = relogio.aoGolpe((golpe, hora) => {
        if (!opcoes.ativo() || acabou || tempo < 0) return
        eventosDaColcheia(ritmo, noPadrao, golpe % 2 === 0 ? 0 : 1).forEach((e) => {
            const quando = hora + (e.atraso * 60) / opcoes.bpm()
            som.tocarCelula(ritmo, e, acorde, quando, volta)
            const quadro = { celula: e.celula, acorde }
            relogio.agendarVisual(() => (visual.value = quadro), quando)
        })
    })

    return {
        reiniciar,
        desligar() {
            semTempo()
            semGolpe()
        },
    }
}

// #endregion
