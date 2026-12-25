import { computed, onUnmounted, ref, watch } from 'vue'
import { audio } from '../../compartilhado/audio'
import { metronomo } from '../../compartilhado/metronomo'
import { banda } from '../../compartilhado/banda'
import { chordById } from '../dicionario/dados/acordes'
import { registrarMusicaTocada } from '../../compartilhado/jornada/jornada.estado'
import { criarPlayerMusica, type Velocidade } from './musicas.player'
import { deveAcompanhar, ligarPlayerAoRelogio, quadroDoPlayer, type QuadroVisual } from './musicas.sincronia'
import type { AcordeTocavel, Musica } from './musicas.tipos'

// #region Notas do acorde para o acompanhamento (local; não altera o dicionário)

const notasParaTocar = (id: AcordeTocavel): string[] => {
    const acorde = chordById[id]
    if (!acorde) return []
    return acorde.positions
        .filter((p) => !acorde.mutedStrings.includes(p.string))
        .map((p) => audio.notaDaCasa(p.string, p.fret))
        .filter((n) => !!n)
}

// #endregion

// #region Composable: liga o estado puro ao metrônomo e ao áudio

export function usePlayerMusica(musica: Musica, velocidadeInicial: Velocidade = 100) {
    const player = criarPlayerMusica(musica)
    player.definirVelocidade(velocidadeInicial)
    /** Toca o acorde no 1º tempo de cada compasso (mudo com o microfone ligado). */
    const acompanhamento = ref(false)
    const acompanhando = computed(() => deveAcompanhar(acompanhamento.value, player.modoMicrofone.value))

    // Quadro da tela: escrito no horário do áudio (Tone.Draw)
    const quadro = ref<QuadroVisual>(quadroDoPlayer(player))
    const sincronizar = () => (quadro.value = quadroDoPlayer(player))

    const desligar = ligarPlayerAoRelogio(
        player,
        metronomo,
        { tocarAcorde: (notas, hora) => audio.tocarAcorde(notas, hora) },
        {
            acompanhar: () => acompanhando.value,
            notasDoAcorde: notasParaTocar,
            aoFim: (inteira) => {
                // Fora do callback do loop: parar descarta o próprio loop
                queueMicrotask(() => metronomo.parar())
                if (inteira) registrarMusicaTocada(musica.id)
            },
        },
        quadro,
    )

    // Parado ou no modo microfone (avanço fora do relógio), a tela segue o estado lógico
    watch([player.indice, player.tocando], () => {
        if (!player.tocando.value) sincronizar()
        else if (player.modoMicrofone.value) quadro.value = { ...quadro.value, indice: player.indice.value }
    })

    async function tocar() {
        if (acompanhamento.value) await audio.iniciar()
        metronomo.definirCompasso(musica.compasso === 3 ? '3/4' : '4/4')
        metronomo.definirBpm(player.bpm.value)
        player.iniciar()
        sincronizar()
        await metronomo.iniciar()
    }

    function pausar() {
        metronomo.parar()
        player.pausar()
    }

    function voltarAoInicio() {
        metronomo.parar()
        player.voltarAoInicio()
    }

    async function alternarAcompanhamento() {
        acompanhamento.value = !acompanhamento.value
        if (acompanhamento.value) await audio.iniciar()
    }

    /** Tocar junto: bateria e baixo seguem o acorde atual (mudos com o microfone ligado). */
    const comBanda = ref(false)
    const notasAtuais = () => {
        const atual = player.atual.value
        return comBanda.value && atual && !player.modoMicrofone.value ? notasParaTocar(atual.acorde) : []
    }
    async function alternarBanda() {
        comBanda.value = !comBanda.value
        if (!comBanda.value) return banda.desligarBanda()
        await banda.ligar(() => (musica.compasso === 3 ? '3/4' : '4/4'), notasAtuais)
    }

    // Velocidade nova vale na hora
    watch(player.bpm, (b) => metronomo.definirBpm(b))

    onUnmounted(() => {
        banda.desligarBanda()
        desligar()
        metronomo.parar()
    })

    return {
        ...player,
        acompanhamento,
        acompanhando,
        comBanda,
        quadro,
        tocar,
        pausar,
        voltarAoInicio,
        alternarAcompanhamento,
        alternarBanda,
    }
}

export type UsoPlayerMusica = ReturnType<typeof usePlayerMusica>

// #endregion
