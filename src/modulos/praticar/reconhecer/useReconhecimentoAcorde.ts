import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { rms } from '../../../compartilhado/afinacao-mic'
import { cromagrama, reconhecer, verificar, type Croma, type Verificacao } from '../../../compartilhado/reconhecimento'

// #region Tipos e parâmetros

export type EstadoMicrofone = 'ocioso' | 'pedindo' | 'ouvindo' | 'negado' | 'sem-suporte' | 'sem-microfone'

export interface ResultadoAcorde {
    melhor: string | null
    similaridade: number
    croma: Croma
    /** Mesmo palpite por vários quadros seguidos: dá para julgar. */
    estavel: boolean
}

export type { Verificacao }

const TAMANHO_FFT = 16384
// ~12 leituras por segundo
const INTERVALO_MS = 80
const QUADROS_MEDIA = 4
const QUADROS_ESTAVEL = 4
// RMS abaixo disto é silêncio (não julga)
const RMS_MINIMO = 0.012
// Quadros de silêncio antes de apagar o resultado
const QUADROS_SILENCIO = 6

// #endregion

// #region Composable: microfone → analisador → cromagrama médio

export function useReconhecimentoAcorde() {
    const estado = ref<EstadoMicrofone>('ocioso')
    const resultado = shallowRef<ResultadoAcorde | null>(null)

    let stream: MediaStream | null = null
    let contexto: AudioContext | null = null
    let analisador: AnalyserNode | null = null
    let timer: ReturnType<typeof setInterval> | undefined
    let historico: Croma[] = []
    let silencio = 0
    let repeticoes = 0
    let ultimoMelhor: string | null = null

    // Média dos últimos quadros, renormalizada (máximo = 1)
    const media = (): Croma => {
        const soma = new Array<number>(12).fill(0).map((_, i) => historico.reduce((s, c) => s + c[i]!, 0))
        const topo = Math.max(...soma)
        return topo > 0 ? soma.map((v) => v / topo) : soma
    }

    const ler = (tempo: Float32Array<ArrayBuffer>, freq: Float32Array<ArrayBuffer>) => {
        if (!analisador || !contexto) return
        analisador.getFloatTimeDomainData(tempo)
        if (rms(tempo) < RMS_MINIMO) {
            if (++silencio > QUADROS_SILENCIO) {
                historico = []
                repeticoes = 0
                ultimoMelhor = null
                resultado.value = null
            }
            return
        }
        silencio = 0
        // dB → magnitude linear
        analisador.getFloatFrequencyData(freq)
        const mag = freq.map((db) => (Number.isFinite(db) ? Math.pow(10, db / 20) : 0))
        historico = [...historico, cromagrama(mag, contexto.sampleRate, TAMANHO_FFT)].slice(-QUADROS_MEDIA)
        const croma = media()
        const topo = reconhecer(croma)[0]
        const melhor = topo && topo.similaridade > 0 ? topo.nome : null
        repeticoes = melhor === ultimoMelhor ? repeticoes + 1 : 1
        ultimoMelhor = melhor
        resultado.value = {
            melhor,
            similaridade: topo?.similaridade ?? 0,
            croma,
            estavel: melhor !== null && repeticoes >= QUADROS_ESTAVEL,
        }
    }

    const parar = () => {
        clearInterval(timer)
        stream?.getTracks().forEach((t) => t.stop())
        void contexto?.close()
        stream = null
        contexto = null
        analisador = null
        historico = []
        resultado.value = null
        if (estado.value === 'ouvindo' || estado.value === 'pedindo') estado.value = 'ocioso'
    }

    const iniciar = async () => {
        if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') {
            estado.value = 'sem-suporte'
            return
        }
        estado.value = 'pedindo'
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
            })
        } catch (e) {
            const nome = e instanceof DOMException ? e.name : ''
            estado.value = nome === 'NotFoundError' || nome === 'OverconstrainedError' ? 'sem-microfone' : 'negado'
            return
        }
        if (estado.value !== 'pedindo') {
            // Saiu da tela enquanto pedia permissão
            stream.getTracks().forEach((t) => t.stop())
            stream = null
            return
        }
        contexto = new AudioContext()
        analisador = contexto.createAnalyser()
        analisador.fftSize = TAMANHO_FFT
        analisador.smoothingTimeConstant = 0.5
        contexto.createMediaStreamSource(stream).connect(analisador)
        estado.value = 'ouvindo'
        const tempo = new Float32Array(TAMANHO_FFT)
        const freq = new Float32Array(TAMANHO_FFT / 2)
        timer = setInterval(() => ler(tempo, freq), INTERVALO_MS)
    }

    /** Julga o quadro atual contra a cifra-alvo; null se não há som. */
    const verificarAlvo = (alvo: string): Verificacao | null =>
        resultado.value ? verificar(resultado.value.croma, alvo) : null

    onBeforeUnmount(() => {
        estado.value = 'ocioso'
        parar()
    })

    return { estado, resultado, iniciar, parar, verificarAlvo }
}

// #endregion
