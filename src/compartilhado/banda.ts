import type * as ToneTipos from 'tone'
import { carregarTone } from './tone-carregador'
import type { VozAcorde } from './ritmos/mao-direita'
import type { BandaRitmo } from './ritmos/ritmos.tipos'

// #region Banda de apoio: bateria sintetizada + baixo, na levada de cada ritmo

/** Força do toque na célula da levada: `X` forte, `x` leve, resto silêncio. */
export const forcaNaCelula = (linha: string, celula: number): number => {
    const c = linha[celula]
    return c === 'X' ? 1 : c === 'x' ? 0.5 : 0
}

class Banda {
    private sons: {
        bumbo: ToneTipos.MembraneSynth
        caixa: ToneTipos.NoiseSynth
        chimbal: ToneTipos.MetalSynth
        baixo: ToneTipos.MonoSynth
        tone: typeof ToneTipos
    } | null = null

    /** Cria os instrumentos (chamar num gesto do aluno, antes de tocar). */
    async preparar() {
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

    /** Toca a célula da levada no horário do áudio; o baixo segue o acorde, uma oitava abaixo. */
    tocar(levada: BandaRitmo, celula: number, voz: VozAcorde | null, hora: number) {
        const s = this.sons
        if (!s) return
        const [bumbo, caixa, chimbal] = [levada.bumbo, levada.caixa, levada.chimbal].map((l) =>
            forcaNaCelula(l, celula),
        )
        if (bumbo) s.bumbo.triggerAttackRelease('C1', '8n', hora, bumbo)
        if (caixa) s.caixa.triggerAttackRelease('16n', hora, caixa)
        if (chimbal) s.chimbal.triggerAttackRelease('C6', '32n', hora, chimbal * 0.8)
        const grau = levada.baixo[celula]
        if (voz && (grau === 'R' || grau === 'Q')) {
            const corda = grau === 'R' ? voz.baixo : voz.alternado
            s.baixo.triggerAttackRelease(s.tone.Frequency(corda.nota).transpose(-12).toNote(), '8n', hora)
        }
    }
}

export const banda = new Banda()
// #endregion
