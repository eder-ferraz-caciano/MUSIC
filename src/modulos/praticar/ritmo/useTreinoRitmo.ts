import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { metronomo } from '../../../compartilhado/metronomo'
import {
    avaliarToque,
    calibrarLatencia,
    desvioDescontado,
    desvioMs,
    lerLatencia,
    precisao,
    salvarLatencia,
    TOQUES_CALIBRAGEM,
    type Avaliacao,
} from './ritmo'
import { useEvolucao } from '../../evolucao/evolucao.estado'

// #region Treino de ritmo: calibrar (toques junto do clique) e depois pontuar
export type FaseRitmo = 'parado' | 'calibrando' | 'treinando'

export function useTreinoRitmo() {
    const fase = ref<FaseRitmo>('parado')
    const latencia = ref<number | null>(lerLatencia())
    const desviosCalibragem = ref<number[]>([])
    const avaliacoes = ref<Avaliacao[]>([])
    const ultimo = ref<Avaliacao | null>(null)
    const falhouCalibragem = ref(false)
    let cliques: number[] = []
    /** O treino ligou o metrônomo: ao acabar, desliga (se já tocava, continua como o aluno deixou). */
    let ligouClique = false
    const desligarClique = () => {
        if (ligouClique) metronomo.parar()
        ligouClique = false
    }

    // Guarda as horas dos últimos cliques no relógio do áudio
    const cancelar = metronomo.aoTempo((_t, _c, hora) => {
        cliques = [...cliques, hora].slice(-8)
    })
    onBeforeUnmount(() => {
        parar()
        cancelar()
    })

    async function comecar(qual: 'calibrando' | 'treinando') {
        cliques = []
        desviosCalibragem.value = []
        avaliacoes.value = []
        ultimo.value = null
        falhouCalibragem.value = false
        fase.value = qual
        if (metronomo.tocando.value) return
        ligouClique = true
        // Som não baixou: volta a "parado" em vez de esperar toques mudos
        await metronomo.iniciar().catch(parar)
    }

    function tocar() {
        const agora = metronomo.horaAudio()
        // Treinando, desconta o atraso do aparelho antes de achar o clique; calibrando, ele ainda é desconhecido
        // e pode passar de meio tempo: aí só valem os cliques que já soaram ou estão por soar
        const d =
            agora === null
                ? null
                : fase.value === 'calibrando'
                  ? desvioMs(agora, cliques)
                  : desvioDescontado(agora, cliques, metronomo.duracaoTempo(), latencia.value ?? 0)
        if (d === null || fase.value === 'parado') return
        if (fase.value === 'calibrando') {
            desviosCalibragem.value = [...desviosCalibragem.value, d]
            if (desviosCalibragem.value.length < TOQUES_CALIBRAGEM) return
            const lat = calibrarLatencia(desviosCalibragem.value)
            falhouCalibragem.value = lat === null
            if (lat !== null) {
                latencia.value = lat
                salvarLatencia(lat)
            }
            fase.value = 'parado'
            desligarClique()
            return
        }
        ultimo.value = avaliarToque(d, 0)
        avaliacoes.value = [...avaliacoes.value, ultimo.value]
        // A meta da trilha libera assim que é batida, sem precisar parar o treino
        if (avaliacoes.value.length >= TOQUES_CALIBRAGEM) medido.value = precisao(avaliacoes.value)
    }

    const evolucao = useEvolucao()
    // Sessão com toques suficientes entra no histórico de evolução
    /** Sessão atual ou última válida (≥ TOQUES_CALIBRAGEM toques): % no tempo; null se ainda não houve. */
    const medido = ref<number | null>(null)
    const parar = () => {
        if (fase.value === 'treinando' && avaliacoes.value.length >= TOQUES_CALIBRAGEM) {
            medido.value = precisao(avaliacoes.value)
            evolucao.medir('ritmo', 'ritmo', medido.value)
        }
        fase.value = 'parado'
        desligarClique()
    }
    // Sem clique não há o que acompanhar: parar o metrônomo encerra o treino
    watch(metronomo.tocando, (t) => !t && fase.value !== 'parado' && parar())
    const percentual = computed(() => precisao(avaliacoes.value))

    return {
        fase,
        latencia,
        desviosCalibragem,
        avaliacoes,
        ultimo,
        falhouCalibragem,
        percentual,
        comecar,
        tocar,
        parar,
        medido,
    }
}
// #endregion
