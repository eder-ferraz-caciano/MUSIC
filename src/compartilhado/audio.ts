import type * as ToneTipos from 'tone'
import { computed, ref } from 'vue'
import { midiToNote, scientificNoteAt } from './teoria'
import {
    ganhoDoGolpe,
    PECAS_BATERIA,
    TOQUES_BATERIA,
    type GolpeBateria,
    type PecaBateria,
    type ToqueBateria,
} from './bateria'
import { carregarTone, protegerSaida } from './tone-carregador'
import { extensaoSuportada, levasDeCarregamento, type ExtensaoSample, type PastaSamples } from './samples'
import { desafinoDoArquivo, taxaAfinada } from './samples.afinacao'

// #region Timbres disponíveis

export type Timbre = 'nylon' | 'steel' | 'electric' | 'dist' | 'piano'

export const TIMBRES: Timbre[] = ['nylon', 'steel', 'electric', 'dist', 'piano']

export const META_TIMBRE: Record<Timbre, { label: string; curto: string; icon: string }> = {
    nylon: { label: 'Violão de nylon', curto: 'Nylon', icon: '🎸' },
    steel: { label: 'Violão de aço', curto: 'Aço', icon: '🪕' },
    electric: { label: 'Guitarra', curto: 'Guitarra', icon: '⚡' },
    dist: { label: 'Guitarra distorcida', curto: 'Distorcida', icon: '🎸' },
    piano: { label: 'Piano', curto: 'Piano', icon: '🎹' },
}

interface ConfigTimbre {
    /** Gravações servidas pelo site (public/samples). */
    pasta: PastaSamples
    reverbWet: number
    distWet: number
    /** dB; as gravações já saem igualadas em -24 LUFS, então só a distorcida compensa o ganho do efeito */
    volume: number
}

const CFG: Record<Timbre, ConfigTimbre> = {
    nylon: { pasta: 'nylon', reverbWet: 0.18, distWet: 0, volume: 0 },
    steel: { pasta: 'steel', reverbWet: 0.12, distWet: 0, volume: 0 },
    electric: { pasta: 'electric', reverbWet: 0.08, distWet: 0, volume: 0 },
    // Distorcida = a guitarra limpa gravada passando pela distorção da cadeia
    dist: { pasta: 'electric', reverbWet: 0.1, distWet: 0.5, volume: -5 },
    piano: { pasta: 'piano', reverbWet: 0.15, distWet: 0, volume: 0 },
}

/** Baixo da banda: a guitarra gravada, uma oitava abaixo e sem o brilho das palhetadas. */
const NOTAS_BAIXO = ['E2', 'G2', 'A2', 'C3', 'E3'] as const
const BAIXO = { corteHz: 700, volume: 4 }

/** Pastas de gravação: as dos timbres e a da bateria, que não tem notas. */
type PastaSom = PastaSamples | 'bateria'

/** Cada peça e toque da bateria mora numa nota do Sampler, sempre na altura original. */
const NOTA_BATERIA = Object.fromEntries(
    PECAS_BATERIA.flatMap((p) => TOQUES_BATERIA.map((t) => `${p}-${t}`)).map((id, i) => [id, midiToNote(36 + i)]),
) as Record<`${PecaBateria}-${ToqueBateria}`, string>

/** Tempo máximo que iniciar() espera os samples antes de seguir sem som. */
const ESPERA_SAMPLES_MS = 8000

/** Quanto soa um golpe abafado com a palma. */
const DURACAO_ABAFADO_S = 0.09

/** Situação do som: a UI avisa quando 'indisponivel'. */
export type EstadoSom = 'ocioso' | 'carregando' | 'pronto' | 'indisponivel'

export const MENSAGEM_SOM_INDISPONIVEL = 'Não deu para carregar o som. Confira a internet e toque de novo.'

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

    /** Buffers já baixados por pasta: cada arquivo é pedido uma vez só (limpa e distorcida dividem a pasta). */
    private buffers = new Map<PastaSom, Map<string, Promise<ToneTipos.ToneAudioBuffer>>>()

    /** Corrige o desafino da gravação; se não der, ela toca como veio. */
    private afinar(buffer: ToneTipos.ToneAudioBuffer, desafino: number) {
        const bruto = desafino ? buffer.get() : undefined
        if (!bruto) return buffer
        try {
            const taxa = taxaAfinada(bruto.sampleRate, desafino)
            const novo = this.tone!.getContext().createBuffer(bruto.numberOfChannels, bruto.length, taxa)
            for (let c = 0; c < bruto.numberOfChannels; c++) novo.copyToChannel(bruto.getChannelData(c), c)
            return buffer.set(novo)
        } catch {
            return buffer
        }
    }

    /** Baixa (ou reaproveita) os buffers das notas pedidas; rejeita se algum arquivo falhar. */
    private async buffersDe(pasta: PastaSom, urls: Record<string, string>) {
        const Tone = this.tone!
        let daPasta = this.buffers.get(pasta)
        if (!daPasta) this.buffers.set(pasta, (daPasta = new Map()))
        const base = `${import.meta.env.BASE_URL}samples/${pasta}/`
        const pares = Object.entries(urls).map(async ([nota, arquivo]) => {
            let p = daPasta.get(arquivo)
            if (!p) {
                p = Tone.ToneAudioBuffer.fromUrl(base + arquivo).then((b) =>
                    this.afinar(b, desafinoDoArquivo(pasta, arquivo)),
                )
                // Falha não fica guardada: a próxima tentativa baixa de novo
                p.catch(() => daPasta.delete(arquivo))
                daPasta.set(arquivo, p)
            }
            return [nota, await p] as const
        })
        return Object.fromEntries(await Promise.all(pares)) as Record<string, ToneTipos.ToneAudioBuffer>
    }

    /** Formatos a tentar: o preferido do navegador e, se ele não decodificar, o AAC, que todos tocam. */
    private formatos(): ExtensaoSample[] {
        // Fora do navegador (testes) não há como perguntar: vai direto ao AAC
        const ext = extensaoSuportada((m) =>
            typeof document === 'undefined' ? '' : document.createElement('audio').canPlayType(m),
        )
        return ext === 'm4a' ? ['m4a'] : [ext, 'm4a']
    }

    /** Baixa as notas no primeiro formato que funcionar; null se todos falharem. */
    private async baixar(pasta: PastaSom, urls: (ext: ExtensaoSample) => Record<string, string>) {
        for (const ext of this.formatos()) {
            const buffers = await this.buffersDe(pasta, urls(ext)).catch(() => null)
            if (buffers) return buffers
        }
        return null
    }

    /** Sampler a partir de buffers já carregados (sem novo download). */
    private samplerDeBuffers(buffers: Record<string, ToneTipos.ToneAudioBuffer>): ToneTipos.Sampler {
        const sampler = new this.tone!.Sampler({ urls: buffers })
        sampler.connect(this.cadeia!.distorcao)
        return sampler
    }

    /** Samplers já trocados cujas últimas notas ainda soam: "Parar" cala estes também. */
    private retirados = new Set<ToneTipos.Sampler>()

    /** Timbres só com o centro do braço, porque a segunda leva falhou: tenta de novo no próximo uso. */
    private incompletos = new Set<Timbre>()

    /** Segunda leva: baixa as notas que faltam e troca o Sampler do centro pelo completo. */
    private async completarSampler(timbre: Timbre) {
        this.incompletos.delete(timbre)
        const { pasta } = CFG[timbre]
        const centro = this.samplers.get(timbre)
        const todos = await this.baixar(pasta, (ext) => {
            const levas = levasDeCarregamento(pasta, ext)
            return { ...levas.centro, ...levas.resto }
        })
        if (!todos) return void this.incompletos.add(timbre)
        if (!centro || this.samplers.get(timbre) !== centro) return
        this.samplers.set(timbre, this.samplerDeBuffers(todos))
        // Espera as notas que ainda soam no Sampler do centro antes de liberá-lo
        this.retirados.add(centro)
        setTimeout(() => {
            this.retirados.delete(centro)
            centro.dispose()
        }, 6000)
    }

    /** Baixa as gravações de um timbre uma vez: o centro do braço primeiro (toca logo), o resto em segundo plano. */
    private carregarSampler(timbre: Timbre): Promise<void> {
        const existente = this.esperas.get(timbre)
        if (existente) return existente
        const { pasta } = CFG[timbre]
        const espera = (async () => {
            const centro = await this.baixar(pasta, (ext) => levasDeCarregamento(pasta, ext).centro)
            if (!centro) {
                // Falha não fica guardada: o próximo toque tenta de novo
                this.esperas.delete(timbre)
                if (this.timbreAtual.value === timbre) this.estadoSom.value = 'indisponivel'
                return
            }
            this.samplers.set(timbre, this.samplerDeBuffers(centro))
            this.carregados.add(timbre)
            if (this.timbreAtual.value === timbre) {
                this.estadoSom.value = 'pronto'
                this.aplicarTimbre()
            }
            void this.completarSampler(timbre)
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
                // Já avisa enquanto o motor de áudio baixa (rede lenta)
                this.estadoSom.value = 'carregando'
                const Tone = await carregarTone()
                this.tone = Tone
                this.cadeia = this.montarCadeia(Tone)
                this.aplicarTimbre()
            }
            await this.tone.start()
            // Já no primeiro som: ligada só pelo metrônomo, o volume caía no meio da visita
            protegerSaida(this.tone)
        } catch {
            // motor de áudio não carregou (offline sem cache): avisa em vez de ficar mudo
            this.estadoSom.value = 'indisponivel'
            return
        }
        const t = this.timbreAtual.value
        if (this.incompletos.has(t)) void this.completarSampler(t)
        if (this.carregados.has(t)) return
        this.atualizarEstado()
        const limite = new Promise<void>((r) => setTimeout(r, ESPERA_SAMPLES_MS))
        await Promise.race([this.carregarSampler(t), limite])
        // Passou do limite mas ainda carregando: segue "carregando"; só a falha real marca indisponível
    }

    // #region Timbre: um do aluno para o app inteiro, e a troca passageira de uma tela

    /** Timbre do aluno (preferência salva), por baixo da troca da tela. */
    private timbreDoAluno: Timbre = 'steel'
    /** Tela que trocou o timbre; só ela desfaz a troca. */
    private donoDaTroca: symbol | null = null

    /** Timbre do aluno: vale em todas as telas e desfaz a troca da tela atual. */
    definirTimbre(timbre: Timbre) {
        this.timbreDoAluno = timbre
        this.donoDaTroca = null
        this.aplicar(timbre)
    }

    /** Troca só enquanto a tela `dono` estiver aberta (usar por `useTimbreDaTela`). */
    trocarNaTela(dono: symbol, timbre: Timbre) {
        this.donoDaTroca = dono
        this.aplicar(timbre)
    }

    /** A tela saiu: volta o timbre do aluno, se a troca ainda era dela. */
    desfazerTroca(dono: symbol) {
        if (this.donoDaTroca !== dono) return
        this.donoDaTroca = null
        this.aplicar(this.timbreDoAluno)
    }

    private aplicar(timbre: Timbre) {
        if (timbre === this.timbreAtual.value) return
        // Toque que ainda esperava era do timbre anterior
        if (this.pendente) this.pendente = () => {}
        if (this.carregados.has(this.timbreAtual.value)) this.anterior = this.timbreAtual.value
        this.timbreAtual.value = timbre
        // Som ainda baixando: o efeito muda junto com ele, porque o anterior segue tocando
        if (this.carregados.has(timbre) || !this.anterior) this.aplicarTimbre()
        if (!this.tone) return
        this.atualizarEstado()
        if (!this.carregados.has(timbre)) void this.carregarSampler(timbre)
    }

    // #endregion

    /** Último timbre que soou: segura a música enquanto o recém-escolhido baixa. */
    private anterior: Timbre | null = null

    /** Para notas agendadas (música, ritmo): o timbre atual ou, enquanto ele baixa, o anterior. */
    private samplerDaMusica(): ToneTipos.Sampler | null {
        return this.samplerPronto() ?? (this.anterior && this.samplers.get(this.anterior)) ?? null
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
        const s = hora === undefined ? this.samplerPronto() : this.samplerDaMusica()
        if (s) s.triggerAttack(nota, hora)
        else if (hora === undefined) this.tocarQuandoPronto(() => this.tocarNota(nota))
    }

    /** Toca as notas juntas; `hora` vem do callback do metrônomo (junto com o clique). */
    tocarAcorde(notas: string[], hora?: number) {
        const s = hora === undefined ? this.samplerPronto() : this.samplerDaMusica()
        if (!notas.length) return
        if (s) s.triggerAttack(notas, hora)
        else if (hora === undefined) this.tocarQuandoPronto(() => this.tocarAcorde(notas))
    }

    /** Golpe abafado com a palma: cala o que soava e corta as notas logo depois do ataque. */
    tocarAbafado(notas: string[]) {
        const s = this.samplerPronto()
        if (!s || !notas.length) return
        s.releaseAll()
        s.triggerAttackRelease(notas, DURACAO_ABAFADO_S)
    }

    // #region Cordas da mão direita (ritmos): cada corda só tem uma nota soando por vez

    /** Nota que cada corda sustenta agora. */
    private cordas = new Map<number, string>()
    private chiado: ToneTipos.NoiseSynth | null = null
    private ultimoChiado = 0

    /** Ataca uma corda e cala a nota que ela sustentava (como na corda de verdade). */
    pulsarCorda(corda: number, nota: string, hora: number, forca: number) {
        const s = this.samplerDaMusica()
        if (!s) return
        const anterior = this.cordas.get(corda)
        if (anterior) s.triggerRelease(anterior, hora)
        s.triggerAttack(nota, hora, forca)
        this.cordas.set(corda, nota)
    }

    /** Ataca já, uma nota por voz (coral, duas mãos): a voz cala a nota que sustentava. */
    pulsarVozAgora(voz: number, nota: string, forca = 1) {
        if (this.tone) this.pulsarCorda(voz, nota, this.tone.now(), forca)
    }

    /** Cala já a nota de uma voz (pausa ou fim da frase). */
    calarVozAgora(voz: number) {
        const soando = this.cordas.get(voz)
        if (!soando || !this.tone) return
        this.samplerDaMusica()?.triggerRelease(soando, this.tone.now())
        this.cordas.delete(voz)
    }

    /** Cala todas as cordas que soam (mão encosta, ou troca de acorde). */
    abafarCordas(hora: number) {
        const s = this.samplerDaMusica()
        if (s && this.cordas.size) s.triggerRelease([...this.cordas.values()], hora)
        this.cordas.clear()
    }

    /** Golpe abafado (x): chiado curto das cordas sem nota definida. */
    rasparCordas(hora: number, forca: number) {
        if (!this.samplerDaMusica() || !this.tone || !this.cadeia) return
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

    // #region Banda: bateria gravada e baixo (a guitarra gravada, uma oitava abaixo)

    private baixo: ToneTipos.Sampler | null = null
    private bateria: ToneTipos.Sampler | null = null
    /** true quando a bateria ou o baixo não baixou: a tela avisa, e o próximo toque tenta de novo. */
    readonly bandaIncompleta = ref(false)

    /** Baixa as gravações da banda (chamar num gesto do aluno, antes de tocar). */
    async prepararBanda() {
        if (this.baixo && this.bateria) return
        const Tone = (this.tone ??= await carregarTone())
        this.cadeia ??= this.montarCadeia(Tone)
        this.aplicarTimbre()
        await Promise.all([this.montarBaixo(Tone), this.montarBateria(Tone)])
        this.bandaIncompleta.value = !this.baixo || !this.bateria
    }

    private async montarBaixo(Tone: typeof ToneTipos) {
        const buffers = await this.baixar('electric', (ext) =>
            Object.fromEntries(NOTAS_BAIXO.map((n) => [n, `${n}.${ext}`])),
        )
        if (!buffers || this.baixo) return
        const filtro = new Tone.Filter({ type: 'lowpass', frequency: BAIXO.corteHz })
        filtro.connect(Tone.getDestination())
        this.baixo = new Tone.Sampler({ urls: buffers, release: 0.15, volume: BAIXO.volume }).connect(filtro)
    }

    private async montarBateria(Tone: typeof ToneTipos) {
        const buffers = await this.baixar('bateria', (ext) =>
            Object.fromEntries(Object.entries(NOTA_BATERIA).map(([id, nota]) => [nota, `${id}.${ext}`])),
        )
        if (!buffers || this.bateria) return
        this.bateria = new Tone.Sampler({ urls: buffers, release: 0.06 }).connect(Tone.getDestination())
    }

    /** Toca o baixo por uma colcheia no horário do áudio; `nota` já na altura do baixo (E1…). */
    tocarBaixo(nota: string, hora: number) {
        this.baixo?.triggerAttackRelease(nota, '8n', hora)
    }

    /** Toca uma peça da bateria no horário do áudio. */
    tocarBateria(golpe: GolpeBateria, hora: number) {
        const b = this.bateria
        if (!b) return
        // Fechar o chimbal cala o aberto, como no pedal de verdade
        if (golpe.peca === 'chimbal' || golpe.peca === 'aberto')
            b.triggerRelease([NOTA_BATERIA['aberto-leve'], NOTA_BATERIA['aberto-forte']], hora)
        b.triggerAttack(NOTA_BATERIA[`${golpe.peca}-${golpe.toque}`], hora, ganhoDoGolpe(golpe))
    }

    // #endregion

    /** Para na hora tudo o que soa ou já estava agendado. */
    silenciar() {
        if (this.pendente) this.pendente = () => {}
        this.samplers.forEach((s) => s.releaseAll())
        this.retirados.forEach((s) => s.releaseAll())
        this.baixo?.releaseAll()
        this.bateria?.releaseAll()
        this.cordas.clear()
    }

    // #endregion

    /** Nota científica da corda/casa (afinação padrão, via núcleo de teoria). */
    notaDaCasa(corda: number, casa: number): string {
        return scientificNoteAt(corda, casa)
    }
}

export const audio = new GerenciadorAudio()

// #endregion
