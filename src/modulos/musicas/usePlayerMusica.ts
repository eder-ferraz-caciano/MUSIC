import { computed, onUnmounted, ref, watch } from 'vue'
import { audio } from '../../compartilhado/audio'
import { metronomo } from '../../compartilhado/metronomo'
import { banda } from '../../compartilhado/banda'
import { RITMO_POR_ID, type IdRitmo } from '../../compartilhado/ritmos'
import { criarCondutor } from '../../compartilhado/ritmos/condutor'
import { vozDoAcorde } from '../dicionario/dicionario.voz'
import { registrarMusicaTocada } from '../../compartilhado/jornada/jornada.estado'
import { criarPlayerMusica, type Velocidade } from './musicas.player'
import { deveAcompanhar, ligarPlayerAoRelogio, quadroDoPlayer, type QuadroVisual } from './musicas.sincronia'
import type { Musica } from './musicas.tipos'

// #region Composable: liga o estado puro ao metrônomo e ao áudio

export function usePlayerMusica(musica: Musica, velocidadeInicial: Velocidade = 100) {
    const player = criarPlayerMusica(musica)
    player.definirVelocidade(velocidadeInicial)
    /** Levada em uso: começa na sugerida para a música. */
    const ritmoId = ref<IdRitmo>(musica.ritmo)
    const ritmo = computed(() => RITMO_POR_ID[ritmoId.value])
    /** Violão toca os acordes na batida (mudo com o microfone ligado). */
    const acompanhamento = ref(true)
    const comBanda = ref(false)
    const comClique = ref(true)
    const acompanhando = computed(() => deveAcompanhar(acompanhamento.value, player.modoMicrofone.value))

    // Quadro da tela: escrito no horário do áudio (fila visual)
    const quadro = ref<QuadroVisual>(quadroDoPlayer(player))
    const sincronizar = () => (quadro.value = quadroDoPlayer(player))

    /** Como a última execução terminou: inteira, só um trecho, ou null (tocando, parada ou outro compasso). */
    const terminou = ref<'inteira' | 'trecho' | null>(null)
    const encerrar = (inteira: boolean) => {
        terminou.value = inteira ? 'inteira' : 'trecho'
        if (inteira) registrarMusicaTocada(musica.id)
    }
    watch([player.indice, player.tocando], () => (terminou.value = null), { flush: 'sync' })

    const condutor = criarCondutor()
    const desligar = ligarPlayerAoRelogio(
        player,
        metronomo,
        {
            tocarCelula: (e, acorde, hora, mix) =>
                condutor.tocar(ritmo.value, e, vozDoAcorde(acorde), hora, player.bpm.value, mix),
        },
        {
            ritmo: () => ritmo.value,
            mixagem: () => ({
                violao: acompanhando.value,
                banda: comBanda.value && !player.modoMicrofone.value,
            }),
            aoFim: (inteira) => {
                // Fora do callback do loop: parar descarta o próprio loop
                queueMicrotask(() => {
                    metronomo.parar()
                    encerrar(inteira)
                })
            },
        },
        quadro,
    )

    /** A contagem de entrada sempre soa; depois dela, o clique segue a escolha do aluno. */
    const acertarClique = () =>
        metronomo.definirClique(comClique.value || (player.tocando.value && player.contagem.value > 0))
    const desligarClique = metronomo.aoTempo(acertarClique)

    // Parado ou no modo microfone (avanço fora do relógio), a tela segue o estado lógico
    watch([player.indice, player.tocando], () => {
        if (!player.tocando.value) sincronizar()
        else if (player.modoMicrofone.value) quadro.value = { ...quadro.value, indice: player.indice.value }
    })

    /** Som chegando depois do clique em tocar; outro clique ou sair da tela desiste. */
    const preparando = ref(false)
    let pedido = 0

    async function tocar() {
        const este = ++pedido
        preparando.value = true
        try {
            await Promise.all([
                acompanhamento.value ? audio.iniciar() : undefined,
                comBanda.value ? banda.preparar() : undefined,
            ])
        } catch {
            // Som não baixou: o AvisoSom explica; o botão volta a "Tocar"
            if (este === pedido) preparando.value = false
            return
        }
        if (este !== pedido) return
        preparando.value = false
        condutor.reiniciar()
        metronomo.definirCompasso(musica.compasso === 3 ? '3/4' : '4/4')
        metronomo.definirBpm(player.bpm.value)
        player.iniciar()
        acertarClique()
        sincronizar()
        await metronomo.iniciar().catch(() => este === pedido && pausar())
        // Saiu ou pausou enquanto o áudio ligava
        if (este !== pedido) metronomo.parar()
    }

    /** Para o relógio e cala as cordas (inclusive o que já estava agendado). */
    function parar() {
        pedido++
        preparando.value = false
        metronomo.parar()
        audio.silenciar()
    }

    function pausar() {
        parar()
        player.pausar()
    }

    function voltarAoInicio() {
        parar()
        player.voltarAoInicio()
    }

    async function alternarAcompanhamento() {
        acompanhamento.value = !acompanhamento.value
        if (acompanhamento.value) await audio.iniciar()
        else audio.silenciar()
    }

    /** Tocar junto: bateria e baixo na levada do ritmo (mudos com o microfone ligado). */
    async function alternarBanda() {
        comBanda.value = !comBanda.value
        if (comBanda.value) await banda.preparar()
    }

    function alternarClique() {
        comClique.value = !comClique.value
        acertarClique()
    }

    const definirRitmo = (id: IdRitmo) => (ritmoId.value = id)

    // Velocidade nova vale na hora
    watch(player.bpm, (b) => metronomo.definirBpm(b))

    onUnmounted(() => {
        desligar()
        desligarClique()
        parar()
        metronomo.definirClique(true)
    })

    return {
        ...player,
        acompanhamento,
        acompanhando,
        comBanda,
        comClique,
        preparando,
        terminou,
        encerrar,
        ritmoId,
        ritmo,
        definirRitmo,
        quadro,
        tocar,
        pausar,
        voltarAoInicio,
        alternarAcompanhamento,
        alternarBanda,
        alternarClique,
    }
}

export type UsoPlayerMusica = ReturnType<typeof usePlayerMusica>

// #endregion
