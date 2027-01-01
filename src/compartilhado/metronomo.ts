import type * as ToneTipos from 'tone'
import { getCurrentInstance, onUnmounted, ref, watch, type Ref } from 'vue'
import { ehTempoForte, limitarBpm, passoDoMetronomo, type Compasso } from './metronomo-calculo'
import { FilaVisual } from './fila-visual'
import { carregarTone, protegerSaida } from './tone-carregador'

// #region Contrato de sincronia (cifra, batida e trilha assinam o mesmo relógio)

/**
 * Antecipação da parte visual em relação ao som, em segundos.
 * 0 = o destaque aparece no mesmo instante do clique (fila visual no horário do áudio).
 */
export const ANTECIPACAO_VISUAL_S = 0

/** Chamado a cada tempo, no callback de áudio; `hora` é o horário exato no AudioContext. */
export type OuvinteTempo = (tempo: number, compasso: number, hora: number) => void
/** Chamado a cada colcheia (golpe da batida), no callback de áudio. */
export type OuvinteGolpe = (golpe: number, hora: number) => void

/** O que a cifra/batida precisa do metrônomo (permite um metrônomo falso nos testes). */
export interface RelogioMetronomo {
    aoTempo(cb: OuvinteTempo): () => void
    aoGolpe(cb: OuvinteGolpe): () => void
    /** Roda `fn` na tela no instante `hora` (menos ANTECIPACAO_VISUAL_S). */
    agendarVisual(fn: () => void, hora: number): void
}

// #endregion

// #region Motor do metrônomo: único ponto do Tone.Transport

class Metronomo implements RelogioMetronomo {
    readonly tocando = ref(false)
    /** Tempo atual (0-based) para animação; -1 parado. */
    readonly tempoAtual = ref(-1)

    private tone: typeof ToneTipos | null = null
    private bpm = 80
    private compasso: Compasso = '4/4'
    /** Compasso pedido com a música andando: entra no próximo tempo 1. */
    private seguinte: Compasso | null = null
    private subdividir = false
    private cliqueLigado = true
    private colcheia = 0
    private sessao = 0
    private loop: ToneTipos.Loop | null = null
    private clique: ToneTipos.MembraneSynth | null = null
    private sub: ToneTipos.Synth | null = null
    private ouvintesTempo = new Set<OuvinteTempo>()
    private ouvintesGolpe = new Set<OuvinteGolpe>()
    private fila = new FilaVisual()
    private quadro = 0

    // Sintetizadores criados sob demanda (exigem gesto do usuário)
    private garantirSons(Tone: typeof ToneTipos) {
        if (this.clique && this.sub) return
        this.clique = new Tone.MembraneSynth({
            pitchDecay: 0.008,
            octaves: 2,
            envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.02 },
        }).toDestination()
        this.sub = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
            volume: -12,
        }).toDestination()
    }

    /** Horário do callback em curso: mudança de andamento feita dentro dele vale nessa hora. */
    private horaDoTick: number | undefined

    // Callback do Transport (colcheia a colcheia) com o horário exato do áudio
    private tick = (hora: number) => {
        this.horaDoTick = hora
        if (this.seguinte && passoDoMetronomo(this.colcheia, this.compasso).golpe === 0) {
            this.compasso = this.seguinte
            this.seguinte = null
            this.colcheia = 0
        }
        const p = passoDoMetronomo(this.colcheia++, this.compasso)
        if (p.ehTempo) {
            const forte = ehTempoForte(this.compasso, p.tempo)
            if (this.cliqueLigado) this.clique?.triggerAttackRelease(forte ? 'G5' : 'C5', '32n', hora, forte ? 1 : 0.7)
            this.agendarVisual(() => (this.tempoAtual.value = p.tempo), hora)
            this.ouvintesTempo.forEach((cb) => cb(p.tempo, p.compasso, hora))
        } else if (this.subdividir && this.cliqueLigado) this.sub?.triggerAttackRelease('C6', '64n', hora, 0.5)
        this.ouvintesGolpe.forEach((cb) => cb(p.golpe, hora))
        this.horaDoTick = undefined
    }

    aoTempo(cb: OuvinteTempo): () => void {
        this.ouvintesTempo.add(cb)
        return () => this.ouvintesTempo.delete(cb)
    }

    aoGolpe(cb: OuvinteGolpe): () => void {
        this.ouvintesGolpe.add(cb)
        return () => this.ouvintesGolpe.delete(cb)
    }

    /** Duração de um tempo no andamento atual, em segundos. */
    duracaoTempo(): number {
        return 60 / this.bpm
    }

    /** Hora atual no relógio do áudio (mesma base de `hora` dos ouvintes); null antes do áudio iniciar. */
    horaAudio(): number | null {
        return this.tone ? this.tone.immediate() : null
    }

    // Desenhos de uma execução já parada são descartados pela sessão
    agendarVisual(fn: () => void, hora: number) {
        const sessao = this.sessao
        const desenhar = () => sessao === this.sessao && fn()
        if (!this.tone) return void desenhar()
        this.fila.agendar(desenhar, hora - ANTECIPACAO_VISUAL_S)
        this.vigiarQuadros()
    }

    // A cada quadro, pinta tudo o que já venceu no relógio do áudio (realinha sem acumular atraso)
    private descarregar = () => {
        if (this.tone) this.fila.descarregar(this.tone.immediate())
    }

    private vigiarQuadros() {
        if (this.quadro || typeof requestAnimationFrame === 'undefined') return
        const passo = () => {
            this.descarregar()
            this.quadro = this.fila.tamanho || this.tocando.value ? requestAnimationFrame(passo) : 0
        }
        this.quadro = requestAnimationFrame(passo)
    }

    /** Pinta agora tudo o que já venceu (ex.: ao voltar de aba oculta). */
    realinhar() {
        this.descarregar()
    }

    /** Pedido de início em curso: parar (ou pedir de novo) durante o carregamento o invalida. */
    private pedido = 0

    /** Liga o relógio; se alguém parar enquanto o áudio carrega, não começa. */
    async iniciar() {
        const este = ++this.pedido
        const Tone = (this.tone ??= await carregarTone())
        await Tone.start()
        if (este !== this.pedido) return
        protegerSaida(Tone)
        this.garantirSons(Tone)
        this.parar()
        const transporte = Tone.getTransport()
        transporte.bpm.value = this.bpm
        this.colcheia = 0
        // Sempre em colcheias: o clique só soa no tempo (ou na subdivisão, se ligada)
        this.loop = new Tone.Loop(this.tick, '8n').start(0)
        transporte.start('+0.05')
        this.tocando.value = true
    }

    /** Clique avulso, sem ligar o relógio: contagem de entrada de quem tem o próprio tempo. */
    async prepararClique() {
        this.garantirSons((this.tone ??= await carregarTone()))
    }

    clicar(forte: boolean) {
        this.clique?.triggerAttackRelease(forte ? 'G5' : 'C5', '32n', undefined, forte ? 1 : 0.7)
    }

    /** Para e remove só o próprio loop (não cancela outros eventos do Transport). */
    parar() {
        this.pedido++
        this.tone?.getTransport().stop()
        this.sessao++
        this.fila.limpar()
        this.loop?.dispose()
        this.loop = null
        this.tocando.value = false
        this.tempoAtual.value = -1
    }

    definirBpm(bpm: number) {
        this.bpm = limitarBpm(bpm)
        if (!this.tone) return
        // Mudança seca, no horário do tempo: a rampa refaz a conta de cada tique do relógio
        const andamento = this.tone.getTransport().bpm
        const hora = this.horaDoTick ?? this.tone.now()
        andamento.cancelScheduledValues(hora)
        andamento.setValueAtTime(this.bpm, hora)
    }

    definirCompasso(c: Compasso) {
        this.compasso = c
        this.seguinte = null
        this.colcheia = 0
    }

    /** Troca o compasso sem parar: vale a partir do próximo tempo 1. */
    definirCompassoSeguinte(c: Compasso) {
        this.seguinte = c
    }

    definirSubdivisao(ativa: boolean) {
        this.subdividir = ativa
    }

    /** Liga ou cala o clique; o relógio e a tela continuam andando. */
    definirClique(ligado: boolean) {
        this.cliqueLigado = ligado
    }
}

export const metronomo = new Metronomo()

// Aba volta ao primeiro plano: pinta na hora o tempo atual, sem esperar o próximo quadro
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => metronomo.realinhar())

// #endregion

// #region Golpe atual para a BatidaAnimada (mesmo relógio do clique)

/**
 * Golpe (colcheia) que soa agora, atualizado no horário do áudio; -1 parado.
 * Uso: `<BatidaAnimada :golpe-atual="golpe" …/>` com `const golpe = useGolpeDoMetronomo()`.
 */
export function useGolpeDoMetronomo(relogio: RelogioMetronomo = metronomo): Ref<number> {
    const golpe = ref(-1)
    const cancelar = relogio.aoGolpe((g, hora) => relogio.agendarVisual(() => (golpe.value = g), hora))
    const pararVigia = watch(metronomo.tocando, (t) => !t && (golpe.value = -1))
    if (getCurrentInstance())
        onUnmounted(() => {
            cancelar()
            pararVigia()
        })
    return golpe
}

// #endregion
