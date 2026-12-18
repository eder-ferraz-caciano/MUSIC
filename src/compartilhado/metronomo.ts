import * as Tone from 'tone'
import { ref } from 'vue'
import { ehTempoForte, limitarBpm, temposDoCompasso, type Compasso } from './metronomo-calculo'

// #region Motor do metrônomo: único ponto do Tone.js para os cliques

class Metronomo {
    readonly tocando = ref(false)
    /** Tempo atual (0-based) para animação; -1 parado. */
    readonly tempoAtual = ref(-1)

    private bpm = 80
    private compasso: Compasso = '4/4'
    private subdividir = false
    private passo = 0
    private loop: Tone.Loop | null = null
    private clique: Tone.MembraneSynth | null = null
    private sub: Tone.Synth | null = null

    // Sintetizadores criados sob demanda (exigem gesto do usuário)
    private garantirSons() {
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

    private intervalo(): string {
        return this.subdividir ? '8n' : '4n'
    }

    // Callback agendado pelo Transport com o horário exato do áudio
    private tick = (hora: number) => {
        const porTempo = this.subdividir ? 2 : 1
        const total = temposDoCompasso(this.compasso) * porTempo
        const passo = this.passo % total
        this.passo = passo + 1
        const tempo = Math.floor(passo / porTempo)
        if (passo % porTempo === 0) {
            const forte = ehTempoForte(this.compasso, tempo)
            this.clique?.triggerAttackRelease(forte ? 'G5' : 'C5', '32n', hora, forte ? 1 : 0.7)
            Tone.getDraw().schedule(() => (this.tempoAtual.value = tempo), hora)
        } else {
            this.sub?.triggerAttackRelease('C6', '64n', hora, 0.5)
        }
    }

    async iniciar() {
        await Tone.start()
        this.garantirSons()
        this.parar()
        const transporte = Tone.getTransport()
        transporte.bpm.value = this.bpm
        this.passo = 0
        this.loop = new Tone.Loop(this.tick, this.intervalo()).start(0)
        transporte.start('+0.05')
        this.tocando.value = true
    }

    parar() {
        Tone.getTransport().stop()
        Tone.getTransport().cancel()
        this.loop?.dispose()
        this.loop = null
        this.tocando.value = false
        this.tempoAtual.value = -1
    }

    definirBpm(bpm: number) {
        this.bpm = limitarBpm(bpm)
        Tone.getTransport().bpm.rampTo(this.bpm, 0.05)
    }

    definirCompasso(c: Compasso) {
        this.compasso = c
        this.passo = 0
    }

    definirSubdivisao(ativa: boolean) {
        this.subdividir = ativa
        if (this.loop) {
            this.loop.interval = this.intervalo()
            this.passo = 0
        }
    }
}

export const metronomo = new Metronomo()

// #endregion
