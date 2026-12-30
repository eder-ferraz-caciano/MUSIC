import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { abrirMicrofone, type ErroMicrofone } from './microfone'
import { detectarFrequencia, frequenciaParaNota, mediana, rms, type LeituraNota } from './afinacao-mic'

// #region Estados do afinador

export type EstadoAfinador = 'ocioso' | 'pedindo' | 'ouvindo' | ErroMicrofone

const JANELA_SUAVIZACAO = 5
// Silêncio por N quadros antes de apagar a leitura
const QUADROS_SILENCIO = 20

// #endregion

// #region Composable: microfone → analisador → leitura suavizada

export function useAfinador() {
    const estado = ref<EstadoAfinador>('ocioso')
    const leitura = shallowRef<LeituraNota | null>(null)

    /** Volume do último quadro (RMS): um salto indica nota tocada de novo. */
    const nivel = ref(0)

    let stream: MediaStream | null = null
    let contexto: AudioContext | null = null
    let analisador: AnalyserNode | null = null
    let quadro = 0
    let recentes: number[] = []
    let silencio = 0

    // Lê um quadro do analisador e atualiza a leitura pela mediana das últimas
    const ler = (buffer: Float32Array<ArrayBuffer>) => {
        if (!analisador || !contexto) return
        analisador.getFloatTimeDomainData(buffer)
        nivel.value = rms(buffer)
        const f = detectarFrequencia(buffer, contexto.sampleRate)
        if (f === null) {
            if (++silencio > QUADROS_SILENCIO) {
                leitura.value = null
                recentes = []
            }
        } else {
            silencio = 0
            // Troca brusca de nota zera o histórico para responder rápido
            const ultimo = recentes[recentes.length - 1]
            if (ultimo !== undefined && Math.abs(1200 * Math.log2(f / ultimo)) > 80) recentes = []
            recentes = [...recentes, f].slice(-JANELA_SUAVIZACAO)
            leitura.value = frequenciaParaNota(mediana(recentes))
        }
        quadro = requestAnimationFrame(() => ler(buffer))
    }

    const parar = () => {
        cancelAnimationFrame(quadro)
        stream?.getTracks().forEach((t) => t.stop())
        void contexto?.close()
        stream = null
        contexto = null
        analisador = null
        recentes = []
        leitura.value = null
        if (estado.value === 'ouvindo' || estado.value === 'pedindo') estado.value = 'ocioso'
    }

    // Chamar no clique: o contexto nasce dentro do gesto (iOS)
    const iniciar = async () => {
        estado.value = 'pedindo'
        const r = await abrirMicrofone(() => estado.value !== 'pedindo')
        if (r === null) return
        if (typeof r === 'string') {
            estado.value = r
            return
        }
        stream = r.stream
        contexto = r.contexto
        analisador = contexto.createAnalyser()
        analisador.fftSize = 4096
        r.fonte.connect(analisador)
        estado.value = 'ouvindo'
        ler(new Float32Array(analisador.fftSize))
    }

    onBeforeUnmount(() => {
        estado.value = 'ocioso'
        parar()
    })

    return { estado, leitura, nivel, iniciar, parar }
}

// #endregion
