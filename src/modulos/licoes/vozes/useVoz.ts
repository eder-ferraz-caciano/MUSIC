import { computed, onUnmounted, ref, watch, type Ref } from 'vue'
import { useAgendador } from '../../../compartilhado/agendador'
import { audio } from '../../../compartilhado/audio'
import { erroDoMicrofone } from '../../../compartilhado/microfone'
import { usePedidoSom } from '../../../compartilhado/pedido-som'
import { lerVoz, midiToNote, TOLERANCIA_VOZ } from '../../../compartilhado/teoria'
import { useAfinador } from '../../../compartilhado/useAfinador'
import { criarSustentacao } from './vozes.regras'

// #region Nota de referência que o microfone não confunde com a voz

/** Quanto a referência soa, e a sobra do som na sala antes de voltar a escutar. */
const REFERENCIA_MS = 1400
const SOBRA_MS = 350

export function useReferencia() {
    const agendador = useAgendador()
    const som = usePedidoSom()
    /** true enquanto o próprio app soa: a leitura não vale. */
    const soando = ref(false)
    const darNota = async (midi: number) => {
        agendador.cancelarTudo()
        soando.value = true
        if (!(await som.ligar())) return
        audio.silenciar()
        audio.tocarNota(midiToNote(midi))
        agendador.agendar(() => audio.silenciar(), REFERENCIA_MS)
        agendador.agendar(() => (soando.value = false), REFERENCIA_MS + SOBRA_MS)
    }
    return { soando, darNota }
}

// #endregion

// #region Cantar e sustentar um alvo: desvio em cents e quanto da nota já foi segurado

const SUSTENTAR_MS = 1500

export function useAlvoCantado(alvo: Ref<number>, aoConseguir: () => void) {
    const mic = useAfinador()
    const referencia = useReferencia()
    const sustentacao = criarSustentacao(SUSTENTAR_MS)
    const progresso = ref(0)
    const lida = computed(() =>
        mic.leitura.value && !referencia.soando.value ? lerVoz(mic.leitura.value.frequencia, alvo.value) : null,
    )
    // Cada quadro do microfone atualiza o nível; é ele que marca o tempo
    let ativo = true
    watch(mic.nivel, () => {
        if (!ativo) return
        const vale = lida.value !== null && Math.abs(lida.value.cents) <= TOLERANCIA_VOZ
        progresso.value = sustentacao.ler(vale, performance.now())
        if (progresso.value < 1) return
        sustentacao.zerar()
        progresso.value = 0
        aoConseguir()
    })
    watch(alvo, () => {
        sustentacao.zerar()
        progresso.value = 0
    })
    onUnmounted(() => (ativo = false))
    const ouvindo = computed(() => mic.estado.value === 'ouvindo')
    const erro = computed(() => erroDoMicrofone(mic.estado.value))
    const alternarMic = () => (ouvindo.value ? mic.parar() : void mic.iniciar())
    return { ...referencia, mic, lida, progresso, ouvindo, erro, alternarMic }
}

// #endregion
