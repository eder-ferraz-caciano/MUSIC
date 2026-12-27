import type * as ToneTipos from 'tone'
import { computed, ref } from 'vue'
import { scientificNoteAt } from './teoria'
import { carregarTone } from './tone-carregador'
import { extensaoSuportada, levasDeCarregamento, type PastaSamples } from './samples'

// #region Timbres disponíveis

export type Timbre = 'nylon' | 'steel' | 'electric' | 'dist' | 'piano'

export const TIMBRES: Timbre[] = ['nylon', 'steel', 'electric', 'dist', 'piano']

export const META_TIMBRE: Record<Timbre, { label: string; icon: string }> = {
    nylon: { label: 'Violão Nylon', icon: '🎸' },
    steel: { label: 'Violão Aço', icon: '🪕' },
    electric: { label: 'Elétrica Limpa', icon: '⚡' },
    dist: { label: 'Elétrica Distorcida', icon: '🎸' },
    piano: { label: 'Piano', icon: '🎹' },
}

// Reserva: banco FluidR3_GM, usado quando o timbre não tem samples locais ou eles falham. Samples reais: banco FluidR3_GM (Frank Wen, CC BY 3.0) via gleitz/midi-js-soundfonts; créditos em /creditos
const GLEITZ = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/'

// 11 notas de E2 a E5; o Sampler transpõe o que fica entre elas
const SAMPLE_URLS: Record<string, string> = {
    A2: 'A2.mp3',
    C3: 'C3.mp3',
    E3: 'E3.mp3',
    G3: 'G3.mp3',
    A3: 'A3.mp3',
    C4: 'C4.mp3',
    E4: 'E4.mp3',
    G4: 'G4.mp3',
    A4: 'A4.mp3',
    C5: 'C5.mp3',
    E5: 'E5.mp3',
}

interface ConfigTimbre {
    /** FluidR3 (reserva). */
    baseUrl: string
    /** Samples gravados servidos pelo site (public/samples); sem isso, só o FluidR3. */
    local?: PastaSamples
    reverbWet: number
    distWet: number
    /** dB */
    volume: number
}

const CFG: Record<Timbre, ConfigTimbre> = {
    nylon: { baseUrl: `${GLEITZ}acoustic_guitar_nylon-mp3/`, reverbWet: 0.18, distWet: 0, volume: 0 },
    steel: { baseUrl: `${GLEITZ}acoustic_guitar_steel-mp3/`, local: 'steel', reverbWet: 0.12, distWet: 0, volume: 1 },
    electric: {
        baseUrl: `${GLEITZ}electric_guitar_clean-mp3/`,
        local: 'electric',
        reverbWet: 0.08,
        distWet: 0,
        volume: 2,
    },
    // Distorcida = a guitarra limpa gravada passando pela distorção da cadeia
    dist: { baseUrl: `${GLEITZ}distortion_guitar-mp3/`, local: 'electric', reverbWet: 0.1, distWet: 0.5, volume: -1 },
    piano: { baseUrl: `${GLEITZ}acoustic_grand_piano-mp3/`, local: 'piano', reverbWet: 0.15, distWet: 0, volume: 0 },
}

/** Tempo máximo que iniciar() espera os samples antes de seguir sem som. */
const ESPERA_SAMPLES_MS = 8000

/** Situação do som: a UI avisa quando 'indisponivel'. */
export type EstadoSom = 'ocioso' | 'carregando' | 'pronto' | 'indisponivel'

export const MENSAGEM_SOM_INDISPONIVEL = 'Som indisponível — verifique a conexão.'

/** Avisos de som presos a uma tela; com zero, o aviso global da casca assume. */
export const avisosSomNaTela = ref(0)

// #endregion

// #region Gerenciador de áudio (Tone.js carregado sob demanda: fora do chunk das telas)

interface Cadeia {
    reverb: ToneTipos.Freeverb
    distorcao: ToneTipos.Distortion
    volume: ToneTipos.Volume
}

class GerenciadorAudio {
    private tone: typeof ToneTipos | null = null
    private cadeia: Cadeia | null = null
    private samplers = new Map<Timbre, ToneTipos.Sampler>()
    private carregados = new Set<Timbre>()
    private esperas = new Map<Timbre, Promise<void>>()

    readonly timbreAtual = ref<Timbre>('steel')
    readonly estadoSom = ref<EstadoSom>('ocioso')
    /** true enquanto os samples do timbre atual baixam. */
    readonly carregando = computed(() => this.estadoSom.value === 'carregando')
    /** false só quando o carregamento falhou (offline/CDN fora). */
    readonly somDisponivel = computed(() => this.estadoSom.value !== 'indisponivel')

    // Nós do efeito criados só depois do gesto (evita aviso de AudioContext)
    private montarCadeia(Tone: typeof ToneTipos): Cadeia {
        const distorcao = new Tone.Distortion({ distortion: 0.65, wet: 0 })
        const compressor = new Tone.Compressor(-18, 4)
        const reverb = new Tone.Freeverb({ roomSize: 0.2, dampening: 3200 })
        const volume = new Tone.Volume(0)
        distorcao.chain(compressor, reverb, volume, Tone.getDestination())
        return { reverb, distorcao, volume }
    }

    private aplicarTimbre() {
        if (!this.cadeia) return
        const cfg = CFG[this.timbreAtual.value]
        this.cadeia.reverb.wet.value = cfg.reverbWet
        this.cadeia.distorcao.wet.value = cfg.distWet
        this.cadeia.volume.volume.value = cfg.volume
    }

    /** Cria um Sampler e espera carregar; null se algum arquivo falhar. */
    private criarSampler(urls: Record<string, string>, baseUrl: string): Promise<ToneTipos.Sampler | null> {
        const Tone = this.tone!
        return new Promise((resolver) => {
            const sampler: ToneTipos.Sampler = new Tone.Sampler({
                urls,
                baseUrl,
                onload: () => resolver(sampler),
                onerror: () => {
                    sampler.dispose()
                    resolver(null)
                },
            })
        })
    }

    /** Troca o Sampler do centro pelo completo; se o completo falhar, o do centro continua. */
    private async completarSampler(
        timbre: Timbre,
        centro: ToneTipos.Sampler,
        urls: Record<string, string>,
        base: string,
    ) {
        const completo = await this.criarSampler(urls, base)
        if (!completo || this.samplers.get(timbre) !== centro) return completo?.dispose()
        completo.connect(this.cadeia!.distorcao)
        this.samplers.set(timbre, completo)
        // Espera as notas que ainda soam no Sampler do centro antes de liberá-lo
        setTimeout(() => centro.dispose(), 6000)
    }

    /**
     * Baixa os samples de um timbre uma vez, em ordem de prioridade:
     * 1) gravações locais, centro do braço primeiro (toca logo) e o resto em segundo plano;
     * 2) se falharem, o FluidR3; 3) se tudo falhar, o som fica indisponível (a UI avisa).
     */
    private carregarSampler(timbre: Timbre): Promise<void> {
        const existente = this.esperas.get(timbre)
        if (existente) return existente
        const cfg = CFG[timbre]
        const espera = (async () => {
            let sampler: ToneTipos.Sampler | null = null
            if (cfg.local) {
                // Fora do navegador (testes) não há <audio>: cai no AAC, que todo navegador toca
                const ext = extensaoSuportada((m) =>
                    typeof document === 'undefined' ? '' : document.createElement('audio').canPlayType(m),
                )
                const { centro, resto } = levasDeCarregamento(cfg.local, ext)
                const base = `${import.meta.env.BASE_URL}samples/${cfg.local}/`
                sampler = await this.criarSampler(centro, base)
                // Segunda leva: um Sampler completo carrega em segundo plano e só troca o do centro
                // quando estiver pronto (nunca toca nota com buffer ainda vazio)
                if (sampler) void this.completarSampler(timbre, sampler, { ...centro, ...resto }, base)
            }
            sampler ??= await this.criarSampler(SAMPLE_URLS, cfg.baseUrl)
            if (!sampler) {
                this.esperas.delete(timbre)
                if (this.timbreAtual.value === timbre) this.estadoSom.value = 'indisponivel'
                return
            }
            sampler.connect(this.cadeia!.distorcao)
            this.samplers.set(timbre, sampler)
            this.carregados.add(timbre)
            if (this.timbreAtual.value === timbre) this.estadoSom.value = 'pronto'
        })()
        this.esperas.set(timbre, espera)
        return espera
    }

    private atualizarEstado() {
        const t = this.timbreAtual.value
        if (!this.tone) return
        this.estadoSom.value = this.carregados.has(t) ? 'pronto' : 'carregando'
    }

    /** Liga o áudio (chamar dentro do gesto) e espera os samples do timbre atual. */
    async iniciar() {
        try {
            if (!this.tone) {
                const Tone = await carregarTone()
                this.tone = Tone
                this.cadeia = this.montarCadeia(Tone)
                this.aplicarTimbre()
            }
            await this.tone.start()
        } catch {
            // motor de áudio não carregou (offline sem cache): avisa em vez de ficar mudo
            this.estadoSom.value = 'indisponivel'
            return
        }
        const t = this.timbreAtual.value
        if (this.carregados.has(t)) return
        this.atualizarEstado()
        const limite = new Promise<void>((r) => setTimeout(r, ESPERA_SAMPLES_MS))
        await Promise.race([this.carregarSampler(t), limite])
        if (!this.carregados.has(t) && this.timbreAtual.value === t) this.estadoSom.value = 'indisponivel'
    }

    definirTimbre(timbre: Timbre) {
        this.timbreAtual.value = timbre
        this.aplicarTimbre()
        if (!this.tone) return
        this.atualizarEstado()
        if (!this.carregados.has(timbre)) void this.carregarSampler(timbre)
    }

    private samplerPronto(): ToneTipos.Sampler | null {
        if (!this.tone || !this.carregados.has(this.timbreAtual.value)) return null
        return this.samplers.get(this.timbreAtual.value) ?? null
    }

    /** Toca uma nota; `hora` (relógio do AudioContext) agenda com precisão. */
    tocarNota(nota: string, hora?: number) {
        // triggerAttack deixa o sample decair naturalmente
        this.samplerPronto()?.triggerAttack(nota, hora)
    }

    /** Toca as notas juntas; `hora` vem do callback do metrônomo (junto com o clique). */
    tocarAcorde(notas: string[], hora?: number) {
        const s = this.samplerPronto()
        if (s && notas.length) s.triggerAttack(notas, hora)
    }

    /** Nota científica da corda/casa (afinação padrão, via núcleo de teoria). */
    notaDaCasa(corda: number, casa: number): string {
        return scientificNoteAt(corda, casa)
    }

    // #region Nomes antigos (em inglês) mantidos para quem ainda importa

    /** @deprecated use `iniciar` */
    init() {
        return this.iniciar()
    }
    /** @deprecated use `definirTimbre` */
    setPreset(timbre: Timbre) {
        this.definirTimbre(timbre)
    }
    /** @deprecated use `tocarNota` */
    playNote(nota: string) {
        this.tocarNota(nota)
    }
    /** @deprecated use `tocarAcorde` */
    playChord(notas: string[]) {
        this.tocarAcorde(notas)
    }
    /** @deprecated use `notaDaCasa` */
    getFretNote(corda: number, casa: number): string {
        return this.notaDaCasa(corda, casa)
    }
    /** @deprecated use `timbreAtual` */
    get currentPreset() {
        return this.timbreAtual
    }
    /** @deprecated use `carregando` */
    get loading() {
        return this.carregando
    }

    // #endregion
}

export const audio = new GerenciadorAudio()

/** @deprecated use `Timbre` */
export type SoundPreset = Timbre
/** @deprecated use `TIMBRES` */
export const PRESET_KEYS = TIMBRES
/** @deprecated use `META_TIMBRE` */
export const PRESET_META = META_TIMBRE

// #endregion
