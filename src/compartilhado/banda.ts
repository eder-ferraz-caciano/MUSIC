import type * as ToneTipos from 'tone'
import { carregarTone } from './tone-carregador'
import { metronomo } from './metronomo'
import { temposDoCompasso, type Compasso } from './metronomo-calculo'
import { padraoBanda } from './banda.padrao'

// #region Banda de apoio: bateria sintetizada + baixo, presos ao relógio do metrônomo

class Banda {
    private sons: {
        bumbo: ToneTipos.MembraneSynth
        caixa: ToneTipos.NoiseSynth
        chimbal: ToneTipos.MetalSynth
        baixo: ToneTipos.MonoSynth
        tone: typeof ToneTipos
    } | null = null
    private desligar: (() => void) | null = null

    private async garantir() {
        if (this.sons) return this.sons
        const Tone = await carregarTone()
        this.sons = {
            tone: Tone,
            bumbo: new Tone.MembraneSynth({ octaves: 4, pitchDecay: 0.05, volume: -6 }).toDestination(),
            caixa: new Tone.NoiseSynth({
                noise: { type: 'white' },
                envelope: { attack: 0.001, decay: 0.13, sustain: 0 },
                volume: -16,
            }).toDestination(),
            chimbal: new Tone.MetalSynth({
                envelope: { attack: 0.001, decay: 0.04, release: 0.01 },
                harmonicity: 5.1,
                resonance: 6000,
                volume: -30,
            }).toDestination(),
            baixo: new Tone.MonoSynth({
                oscillator: { type: 'triangle' },
                filter: { Q: 1, type: 'lowpass', rolloff: -24 },
                envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.2 },
                volume: -8,
            }).toDestination(),
        }
        return this.sons
    }

    /** Liga a banda; `notas` devolve as notas do acorde atual (o baixo usa a mais grave). */
    async ligar(compasso: () => Compasso, notas: () => string[]) {
        const s = await this.garantir()
        this.desligar?.()
        this.desligar = metronomo.aoGolpe((golpe, hora) => {
            const p = padraoBanda(golpe, temposDoCompasso(compasso()))
            if (p.bumbo) s.bumbo.triggerAttackRelease('C1', '8n', hora)
            if (p.caixa) s.caixa.triggerAttackRelease('16n', hora)
            if (p.chimbal) s.chimbal.triggerAttackRelease('C6', '32n', hora, golpe % 2 ? 0.4 : 0.8)
            const lista = notas()
            if (p.baixo && lista.length) {
                const grave = lista.reduce((a, b) =>
                    s.tone.Frequency(b).toMidi() < s.tone.Frequency(a).toMidi() ? b : a,
                )
                s.baixo.triggerAttackRelease(s.tone.Frequency(grave).transpose(-12).toNote(), '4n', hora)
            }
        })
    }

    desligarBanda() {
        this.desligar?.()
        this.desligar = null
    }
}

export const banda = new Banda()
// #endregion
