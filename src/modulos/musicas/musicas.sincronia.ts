import type { Ref } from 'vue'
import type { RelogioMetronomo } from '../../compartilhado/metronomo'
import { eventosDaColcheia, type EventoRitmo, type Ritmo } from '../../compartilhado/ritmos'
import type { Mixagem } from '../../compartilhado/ritmos/condutor'
import type { PlayerMusica } from './musicas.player'
import type { AcordeTocavel } from './musicas.tipos'

// #region Contratos (metrônomo e som falsos nos testes)

/** Quadro mostrado na tela: atualizado no horário do áudio, não antes. */
export interface QuadroVisual {
    indice: number
    tempoNoCompasso: number
    contagem: number
    /** Célula do ritmo em destaque; -1 fora da música (contagem/parado). */
    golpe: number
}

export interface SomAcompanhamento {
    /** Uma célula da levada, no horário exato em que ela soa (já com o suingue). */
    tocarCelula(e: EventoRitmo, acorde: AcordeTocavel, hora: number, mix: Mixagem): void
}

export interface OpcoesSincronia {
    ritmo: () => Ritmo
    /** Violão e banda ligados agora (já considerando o microfone). */
    mixagem: () => Mixagem
    /** Música chegou ao fim; `inteira` segue a regra "tocada inteira". */
    aoFim: (inteira: boolean) => void
}

// #endregion

// #region Avanço pelo microfone: um compasso por vez, no tempo da música

/** Tempo que o microfone leva para reconhecer um acorde novo (4 leituras de 80 ms). */
const ATRASO_DO_OUVIDO_MS = 320

/**
 * Quanto o compasso ainda fica na tela depois de o acorde certo ser ouvido. No acorde que já vinha
 * soando não há atraso de reconhecimento a descontar.
 */
export const esperaDoCompasso = (tempos: number, bpm: number, jaSoava: boolean): number =>
    (tempos * 60_000) / bpm - (jaSoava ? 0 : ATRASO_DO_OUVIDO_MS)

// #endregion

// #region Regra do acompanhamento com microfone

/**
 * Com o microfone ouvindo, o acompanhamento fica mudo: senão o alto-falante
 * toca o acorde certo, o microfone capta e a música avança sozinha.
 */
export const deveAcompanhar = (acompanhamento: boolean, microfoneLigado: boolean): boolean =>
    acompanhamento && !microfoneLigado

// #endregion

// #region Ligação metrônomo ↔ cifra (tudo no callback de áudio)

export const quadroDoPlayer = (p: PlayerMusica, golpe = -1): QuadroVisual => ({
    indice: p.indice.value,
    tempoNoCompasso: p.tempoNoCompasso.value,
    contagem: p.contagem.value,
    golpe,
})

const tocandoMusica = (p: PlayerMusica) => p.tocando.value && p.contagem.value === 0 && p.tempoNoCompasso.value >= 0

/** Tempos desde o início da música (ou do loop): alinha padrões de 2 compassos com o trecho. */
export const tempoNoTrecho = (p: PlayerMusica): number =>
    (p.indice.value - (p.loop.value?.inicio ?? 0)) * p.musica.compasso + p.tempoNoCompasso.value

/**
 * Cada tempo do relógio avança o estado lógico do player (mesmo com a aba em
 * segundo plano); cada colcheia agenda as células da levada no horário exato e a tela via agendarVisual.
 * Devolve o cancelador das assinaturas.
 */
export function ligarPlayerAoRelogio(
    player: PlayerMusica,
    relogio: RelogioMetronomo,
    som: SomAcompanhamento,
    opcoes: OpcoesSincronia,
    visual: Ref<QuadroVisual>,
): () => void {
    const semTempo = relogio.aoTempo((_tempo, _compasso, hora) => {
        if (!player.tocando.value) return
        const evento = player.aoTempo()
        const quadro = quadroDoPlayer(player, visual.value.golpe)
        // Com o microfone o compasso anda fora do relógio: o desenho agendado antes não o traz de volta
        relogio.agendarVisual(
            () => (visual.value = player.modoMicrofone.value ? { ...quadro, indice: player.indice.value } : quadro),
            hora,
        )
        if (evento === 'fim') opcoes.aoFim(player.tocadaInteira())
    })
    const semGolpe = relogio.aoGolpe((golpe, hora) => {
        const destacar = (g: number, quando: number) =>
            relogio.agendarVisual(() => (visual.value = { ...visual.value, golpe: g }), quando)
        if (!tocandoMusica(player)) return destacar(-1, hora)
        const mix = opcoes.mixagem()
        eventosDaColcheia(opcoes.ritmo(), tempoNoTrecho(player), golpe % 2 === 0 ? 0 : 1).forEach((e) => {
            const quando = hora + (e.atraso * 60) / player.bpm.value
            if (mix.violao || mix.banda) som.tocarCelula(e, player.atual.value.acorde, quando, mix)
            destacar(e.celula, quando)
        })
    })
    return () => {
        semTempo()
        semGolpe()
    }
}

// #endregion
