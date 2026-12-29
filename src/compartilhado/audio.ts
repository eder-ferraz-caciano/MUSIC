import type * as ToneTipos from 'tone'
import { computed, ref } from 'vue'
import { scientificNoteAt } from './teoria'
import { carregarTone } from './tone-carregador'
import { extensaoSuportada, levasDeCarregamento, type ExtensaoSample, type PastaSamples } from './samples'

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
    /** dB; as gravações já saem igualadas em -24 LUFS, então só a distorcida compensa o ganho do efeito */
    volume: number
}

const CFG: Record<Timbre, ConfigTimbre> = {
    nylon: { baseUrl: `${GLEITZ}acoustic_guitar_nylon-mp3/`, local: 'nylon', reverbWet: 0.18, distWet: 0, volume: 0 },
    steel: { baseUrl: `${GLEITZ}acoustic_guitar_steel-mp3/`, local: 'steel', reverbWet: 0.12, distWet: 0, volume: 0 },
    electric: {
        baseUrl: `${GLEITZ}electric_guitar_clean-mp3/`,
        local: 'electric',
        reverbWet: 0.08,
        distWet: 0,
        volume: 0,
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

export const MENSAGEM_SOM_CARREGANDO = 'Carregando os sons do instrumento…'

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
    /** Timbres que caíram no FluidR3 porque as gravações não carregaram. */
    readonly timbresNaReserva = ref<Timbre[]>([])
    /** O timbre atual está tocando com o som básico de reserva? */
    readonly naReserva = computed(() => this.timbresNaReserva.value.includes(this.timbreAtual.value))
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

    /** Buffers já baixados por pasta: cada arquivo é pedido uma vez só (limpa e distorcida dividem a pasta). */
    private buffers = new Map<PastaSamples, Map<string, Promise<ToneTipos.ToneAudioBuffer>>>()

    /** Baixa (ou reaproveita) os buffers das notas pedidas; rejeita se algum arquivo falhar. */
    private async buffersDe(pasta: PastaSamples, urls: Record<string, string>) {
        const Tone = this.tone!
        let daPasta = this.buffers.get(pasta)
        if (!daPasta) this.buffers.set(pasta, (daPasta = new Map()))
        const base = `${import.meta.env.BASE_URL}samples/${pasta}/`
        const pares = Object.entries(urls).map(async ([nota, arquivo]) => {
            let p = daPasta.get(nota)
            if (!p) {
                p = Tone.ToneAudioBuffer.fromUrl(base + arquivo)
                // Falha não fica guardada: a próxima tentativa baixa de novo
                p.catch(() => daPasta.delete(nota))
                daPasta.set(nota, p)
            }
            return [nota, await p] as const
        })
        return Object.fromEntries(await Promise.all(pares)) as Record<string, ToneTipos.ToneAudioBuffer>
    }

    /** Sampler a partir de buffers já carregados (sem novo download). */
    private samplerDeBuffers(buffers: Record<string, ToneTipos.ToneAudioBuffer>): ToneTipos.Sampler {
        const sampler = new this.tone!.Sampler({ urls: buffers })
        sampler.connect(this.cadeia!.distorcao)
        return sampler
    }

    /** Samplers já trocados cujas últimas notas ainda soam: "Parar" cala estes também. */
    private retirados = new Set<ToneTipos.Sampler>()

    /** Segunda leva: baixa só as notas que faltam e troca o Sampler do centro pelo completo. */
    private async completarSampler(
        timbre: Timbre,
        pasta: PastaSamples,
        ext: ExtensaoSample,
        centro: ToneTipos.Sampler,
    ) {
        const { centro: urlsCentro, resto } = levasDeCarregamento(pasta, ext)
        const todos = await this.buffersDe(pasta, { ...urlsCentro, ...resto }).catch(() => null)
        if (!todos || this.samplers.get(timbre) !== centro) return
        this.samplers.set(timbre, this.samplerDeBuffers(todos))
        // Espera as notas que ainda soam no Sampler do centro antes de liberá-lo
        this.retirados.add(centro)
        setTimeout(() => {
            this.retirados.delete(centro)
            centro.dispose()
        }, 6000)
    }

    /**
     * Baixa os samples de um timbre uma vez, em ordem de prioridade:
     * 1) gravações locais, centro do braço primeiro (toca logo) e o resto em segundo plano;
     * 2) se falharem, o FluidR3 (e a UI avisa que é o som básico); 3) se tudo falhar, indisponível.
     */
    private carregarSampler(timbre: Timbre): Promise<void> {
        const existente = this.esperas.get(timbre)
        if (existente) return existente
        const cfg = CFG[timbre]
        const espera = (async () => {
            let sampler: ToneTipos.Sampler | null = null
            let reserva = false
            if (cfg.local) {
                // Fora do navegador (testes) não há <audio>: cai no AAC, que todo navegador toca
                const ext = extensaoSuportada((m) =>
                    typeof document === 'undefined' ? '' : document.createElement('audio').canPlayType(m),
                )
                const centro = await this.buffersDe(cfg.local, levasDeCarregamento(cfg.local, ext).centro).catch(
                    () => null,
                )
                if (centro) {
                    sampler = this.samplerDeBuffers(centro)
                    this.samplers.set(timbre, sampler)
                    void this.completarSampler(timbre, cfg.local, ext, sampler)
                } else reserva = true
            }
            if (!sampler) {
                sampler = await this.criarSampler(SAMPLE_URLS, cfg.baseUrl)
                sampler?.connect(this.cadeia!.distorcao)
                if (sampler) this.samplers.set(timbre, sampler)
            }
            if (!sampler) {
                this.esperas.delete(timbre)
                if (this.timbreAtual.value === timbre) this.estadoSom.value = 'indisponivel'
                return
            }
            if (reserva) this.timbresNaReserva.value = [...this.timbresNaReserva.value, timbre]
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
        // Passou do limite mas ainda carregando (gravação ou reserva): segue "carregando"; só a falha real marca indisponível
    }

    definirTimbre(timbre: Timbre) {
        // Toque que ainda esperava era do timbre anterior
        if (this.pendente) this.pendente = () => {}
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

    /** Último toque pedido antes de o som estar pronto. */
    private pendente: (() => void) | null = null

    /** Primeiro toque da visita: liga o áudio e toca quando os samples chegam (só o último pedido, sem acumular). */
    private tocarQuandoPronto(tocar: () => void) {
        const jaEspera = this.pendente !== null
        this.pendente = tocar
        if (jaEspera) return
        void this.iniciar().then(() => {
            const ultimo = this.pendente
            this.pendente = null
            if (this.samplerPronto()) ultimo?.()
        })
    }

    /** Toca uma nota; `hora` (relógio do AudioContext) agenda com precisão. */
    tocarNota(nota: string, hora?: number) {
        // triggerAttack deixa o sample decair naturalmente
        const s = this.samplerPronto()
        if (s) s.triggerAttack(nota, hora)
        else if (hora === undefined) this.tocarQuandoPronto(() => this.tocarNota(nota))
    }

    /** Toca as notas juntas; `hora` vem do callback do metrônomo (junto com o clique). */
    tocarAcorde(notas: string[], hora?: number) {
        const s = this.samplerPronto()
        if (!notas.length) return
        if (s) s.triggerAttack(notas, hora)
        else if (hora === undefined) this.tocarQuandoPronto(() => this.tocarAcorde(notas))
    }

    // #region Cordas da mão direita (ritmos): cada corda só tem uma nota soando por vez

    /** Nota que cada corda sustenta agora. */
    private cordas = new Map<number, string>()
    private chiado: ToneTipos.NoiseSynth | null = null
    private ultimoChiado = 0

    /** Ataca uma corda e cala a nota que ela sustentava (como na corda de verdade). */
    pulsarCorda(corda: number, nota: string, hora: number, forca: number) {
        const s = this.samplerPronto()
        if (!s) return
        const anterior = this.cordas.get(corda)
        if (anterior) s.triggerRelease(anterior, hora)
        s.triggerAttack(nota, hora, forca)
        this.cordas.set(corda, nota)
    }

    /** Cala todas as cordas que soam (mão encosta, ou troca de acorde). */
    abafarCordas(hora: number) {
        const s = this.samplerPronto()
        if (s && this.cordas.size) s.triggerRelease([...this.cordas.values()], hora)
        this.cordas.clear()
    }

    /** Golpe abafado (x): chiado curto das cordas sem nota definida. */
    rasparCordas(hora: number, forca: number) {
        if (!this.samplerPronto() || !this.tone || !this.cadeia) return
        if (!this.chiado) {
            const filtro = new this.tone.Filter({ type: 'bandpass', frequency: 1900, Q: 0.9 })
            filtro.connect(this.cadeia.volume)
            this.chiado = new this.tone.NoiseSynth({
                noise: { type: 'pink' },
                envelope: { attack: 0.002, decay: 0.045, sustain: 0 },
                volume: -4,
            }).connect(filtro)
        }
        // O Tone exige horários crescentes na mesma fonte de ruído
        this.ultimoChiado = Math.max(hora, this.ultimoChiado + 0.002)
        this.chiado.triggerAttackRelease(0.04, this.ultimoChiado, forca)
    }

    /** Para na hora tudo o que soa ou já estava agendado. */
    silenciar() {
        if (this.pendente) this.pendente = () => {}
        this.samplers.forEach((s) => s.releaseAll())
        this.retirados.forEach((s) => s.releaseAll())
        this.cordas.clear()
    }

    // #endregion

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
