import { onUnmounted, ref, watch } from 'vue'
import { audio } from '../../compartilhado/audio'
import { metronomo } from '../../compartilhado/metronomo'
import { chordById } from '../dicionario/dados/acordes'
import { registrarMusicaTocada } from '../../compartilhado/jornada/jornada.estado'
import { criarPlayerMusica } from './musicas.player'
import type { ChordId, Musica } from './musicas.tipos'

// #region Notas do acorde para o acompanhamento (local; não altera o dicionário)

const notasParaTocar = (id: ChordId): string[] => {
    const acorde = chordById[id]
    if (!acorde) return []
    return acorde.positions
        .filter((p) => !acorde.mutedStrings.includes(p.string))
        .map((p) => audio.getFretNote(p.string, p.fret))
        .filter((n) => !!n)
}

// #endregion

// #region Composable: liga o estado puro ao metrônomo e ao áudio

export function usarPlayerMusica(musica: Musica) {
    const player = criarPlayerMusica(musica)
    /** Toca o acorde no 1º tempo de cada compasso. */
    const acompanhamento = ref(false)

    // Cada mudança de tempoAtual é um tempo novo do metrônomo
    watch(metronomo.tempoAtual, (t) => {
        if (t < 0 || !player.tocando.value) return
        const evento = player.aoTempo()
        // Música tocada até o fim conta na jornada (XP e conquistas)
        if (evento === 'fim') {
            metronomo.parar()
            registrarMusicaTocada(musica.id)
        } else if (evento === 'novo-compasso' && acompanhamento.value)
            audio.playChord(notasParaTocar(player.atual.value.acorde))
    })

    async function tocar() {
        if (acompanhamento.value) await audio.init()
        metronomo.definirCompasso(musica.compasso === 3 ? '3/4' : '4/4')
        metronomo.definirBpm(player.bpm.value)
        player.iniciar()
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
        if (acompanhamento.value) await audio.init()
    }

    // Velocidade nova vale na hora
    watch(player.bpm, (b) => metronomo.definirBpm(b))

    onUnmounted(() => metronomo.parar())

    return { ...player, acompanhamento, tocar, pausar, voltarAoInicio, alternarAcompanhamento }
}

export type UsoPlayerMusica = ReturnType<typeof usarPlayerMusica>

// #endregion
