import type { Ref } from 'vue'
import type { RelogioMetronomo } from '../../compartilhado/metronomo'
import { temposDoCompasso } from '../../compartilhado/metronomo-calculo'
import {
    acordeDoCompasso,
    bpmInicial,
    bpmSeguinte,
    eventosDaColcheia,
    temposDeContagem,
    voltaDoCompasso,
    type EventoRitmo,
    type Ritmo,
} from '../../compartilhado/ritmos'

// #region Contratos

/** Ouvir toca no andamento escolhido; toque junto começa lento e acelera até ele. */
export type ModoRitmo = 'ouvir' | 'toque-junto'

export interface QuadroRitmo {
    /** Célula que soa agora; -1 parado ou na contagem. */
    celula: number
    /** Tempos que faltam da contagem de entrada (0 = tocando). */
    contagem: number
    /** Posição na progressão de acordes. */
    acorde: number
}

export const QUADRO_PARADO: QuadroRitmo = { celula: -1, contagem: 0, acorde: 0 }

export interface SomRitmo {
    /** `volta`: quantas vezes a progressão inteira já passou. */
    tocarCelula(e: EventoRitmo, acorde: string, hora: number, bpm: number, volta: number): void
    /** Último tempo da contagem: o clique passa a seguir a escolha do aluno. */
    aoComecar(): void
    definirBpm(bpm: number): void
}

export interface OpcoesRitmo {
    ativo: () => boolean
    plano: () => { modo: ModoRitmo; alvo: number; inicio: number; recomecos: number }
}

// #endregion

// #region Ligação metrônomo → ritmo (tudo no callback de áudio)

export function ligarRitmoAoRelogio(
    ritmo: Ritmo,
    relogio: RelogioMetronomo,
    som: SomRitmo,
    opcoes: OpcoesRitmo,
    visual: Ref<QuadroRitmo>,
) {
    const tempos = temposDoCompasso(ritmo.compasso)
    const contagem = temposDeContagem(ritmo)
    /** Tempos desde o fim da contagem (negativo durante ela). */
    let posicao = -contagem - 1
    let bpm = 0
    /** Compasso em que o treino (re)começou: "Começar em" tocando recomeça a subida. */
    let base = 0
    let recomecos = 0

    const andamento = (compasso: number) => {
        const p = opcoes.plano()
        if (compasso === 0 || p.recomecos !== recomecos) {
            base = compasso
            recomecos = p.recomecos
        }
        const treino = compasso === base ? bpmInicial(p) : bpmSeguinte(bpm, p, ritmo, compasso - base)
        const novo = p.modo === 'ouvir' ? p.alvo : treino
        if (novo === bpm) return
        bpm = novo
        som.definirBpm(novo)
    }

    /** Prepara uma nova execução: andamento inicial e contagem do zero. */
    const reiniciar = () => {
        posicao = -contagem - 1
        bpm = 0
        andamento(0)
        visual.value = { ...QUADRO_PARADO, contagem }
    }

    const semTempo = relogio.aoTempo((_t, _c, hora) => {
        if (!opcoes.ativo()) return
        posicao++
        // O clique do tempo já soou: a escolha do aluno vale a partir do próximo
        if (posicao === -1) som.aoComecar()
        if (posicao < 0) {
            const falta = -posicao
            relogio.agendarVisual(() => (visual.value = { ...QUADRO_PARADO, contagem: falta }), hora)
            return
        }
        if (posicao % tempos === 0) andamento(posicao / tempos)
    })

    const semGolpe = relogio.aoGolpe((golpe, hora) => {
        if (!opcoes.ativo() || posicao < 0) return
        const compasso = Math.floor(posicao / tempos)
        const acorde = acordeDoCompasso(ritmo, compasso)
        const volta = voltaDoCompasso(ritmo, compasso)
        eventosDaColcheia(ritmo, posicao, golpe % 2 === 0 ? 0 : 1).forEach((e) => {
            const quando = hora + (e.atraso * 60) / bpm
            som.tocarCelula(e, ritmo.progressao.acordes[acorde]!, quando, bpm, volta)
            relogio.agendarVisual(() => (visual.value = { celula: e.celula, contagem: 0, acorde }), quando)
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
