import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { audio, type Timbre } from '../../compartilhado/audio'
import { banda } from '../../compartilhado/banda'
import { metronomo } from '../../compartilhado/metronomo'
import { limitarBpm } from '../../compartilhado/metronomo-calculo'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import type { Ritmo } from '../../compartilhado/ritmos'
import { criarCondutor } from '../../compartilhado/ritmos/condutor'
import { vozDoAcorde } from '../dicionario/dicionario.voz'
import { ligarRitmoAoRelogio, QUADRO_PARADO, type ModoRitmo, type QuadroRitmo } from './ritmos.sincronia'

// #region Player de um ritmo: relógio, violão, banda e treino que acelera

export function usePlayerRitmo(ritmo: Ritmo) {
    const preferencias = usePreferencias()
    const tocando = ref(false)
    const preparando = ref(false)
    const modo = ref<ModoRitmo>('ouvir')
    /** Andamento escolhido; no "toque junto", é onde o treino chega. */
    const bpm = ref(ritmo.bpm)
    /** Fração do andamento em que o "toque junto" começa. */
    const inicio = ref(0.6)
    let recomecos = 0
    const comViolao = ref(true)
    const comClique = ref(true)
    const comBanda = ref(false)
    const quadro = ref<QuadroRitmo>(QUADRO_PARADO)
    /** Andamento que soa agora (muda sozinho no "toque junto"). */
    const bpmAtual = ref(ritmo.bpm)

    const condutor = criarCondutor()
    const ligacao = ligarRitmoAoRelogio(
        ritmo,
        metronomo,
        {
            tocarCelula: (e, acorde, hora, b) =>
                condutor.tocar(ritmo, e, vozDoAcorde(acorde), hora, b, {
                    violao: comViolao.value,
                    banda: comBanda.value,
                }),
            aoComecar: () => metronomo.definirClique(comClique.value),
            definirBpm: (b) => {
                bpmAtual.value = b
                metronomo.definirBpm(b)
            },
        },
        {
            ativo: () => tocando.value,
            plano: () => ({ modo: modo.value, alvo: bpm.value, inicio: inicio.value, recomecos }),
        },
        quadro,
    )

    let pedido = 0

    async function tocar() {
        const este = ++pedido
        preparando.value = true
        try {
            await Promise.all([audio.iniciar(), comBanda.value ? banda.preparar() : undefined])
        } catch {
            // Som não baixou: o AvisoSom explica; o botão volta a "Tocar"
            if (este === pedido) parar()
            return
        }
        if (este !== pedido) return
        preparando.value = false
        condutor.reiniciar()
        ligacao.reiniciar()
        // A contagem sempre soa, mesmo com o metrônomo desligado
        metronomo.definirClique(true)
        metronomo.definirCompasso(ritmo.compasso)
        tocando.value = true
        await metronomo.iniciar().catch(() => este === pedido && parar())
        if (este !== pedido) metronomo.parar()
    }

    function parar() {
        pedido++
        preparando.value = false
        tocando.value = false
        metronomo.parar()
        audio.silenciar()
        quadro.value = QUADRO_PARADO
    }

    const alternar = () => (tocando.value || preparando.value ? parar() : void tocar())

    function definirModo(m: ModoRitmo) {
        if (m === modo.value) return
        if (tocando.value || preparando.value) parar()
        modo.value = m
    }

    const definirBpm = (b: number) => (bpm.value = limitarBpm(b))
    /** Vale na hora: tocando, o treino recomeça do novo ponto no próximo compasso. */
    const definirInicio = (fracao: number) => {
        inicio.value = fracao
        recomecos++
    }
    // No modo ouvir o andamento muda na hora; no treino vale no próximo compasso
    watch(bpm, (b) => {
        if (modo.value !== 'ouvir') return
        bpmAtual.value = b
        metronomo.definirBpm(b)
    })

    function alternarViolao() {
        comViolao.value = !comViolao.value
        if (!comViolao.value) audio.silenciar()
    }
    function alternarClique() {
        comClique.value = !comClique.value
        if (quadro.value.contagem <= 1) metronomo.definirClique(comClique.value)
    }
    async function alternarBanda() {
        comBanda.value = !comBanda.value
        if (comBanda.value) await banda.preparar()
    }

    // #region Timbre do estilo só nesta tela; ao sair, volta o do aluno
    const timbre = computed(() => audio.timbreAtual.value)
    const definirTimbre = (t: Timbre) => audio.definirTimbre(t)
    onMounted(() => audio.definirTimbre(ritmo.timbre))
    // #endregion

    onUnmounted(() => {
        ligacao.desligar()
        parar()
        metronomo.definirClique(true)
        audio.definirTimbre(preferencias.timbreDasLicoes)
    })

    return {
        ritmo,
        tocando,
        preparando,
        modo,
        bpm,
        bpmAtual,
        inicio,
        comViolao,
        comClique,
        comBanda,
        quadro,
        timbre,
        alternar,
        parar,
        definirModo,
        definirBpm,
        definirInicio,
        definirTimbre,
        alternarViolao,
        alternarClique,
        alternarBanda,
    }
}

export type UsoPlayerRitmo = ReturnType<typeof usePlayerRitmo>

// #endregion
