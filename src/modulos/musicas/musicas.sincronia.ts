import type { Ref } from 'vue'
import type { RelogioMetronomo } from '../../compartilhado/metronomo'
import type { PlayerMusica } from './musicas.player'
import type { AcordeTocavel } from './musicas.tipos'

// #region Contratos (metrônomo e som falsos nos testes)

/** Quadro mostrado na tela: atualizado no horário do áudio, não antes. */
export interface QuadroVisual {
    indice: number
    tempoNoCompasso: number
    contagem: number
    /** Golpe da batida em destaque; -1 fora da música (contagem/parado). */
    golpe: number
}

export interface SomAcompanhamento {
    tocarAcorde(notas: string[], hora: number): void
}

export interface OpcoesSincronia {
    /** Acompanhamento ligado agora (já considerando o microfone). */
    acompanhar: () => boolean
    notasDoAcorde: (id: AcordeTocavel) => string[]
    /** Música chegou ao fim; `inteira` segue a regra "tocada inteira". */
    aoFim: (inteira: boolean) => void
}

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

/**
 * Cada tempo do relógio avança o estado lógico do player (mesmo com a aba em
 * segundo plano), agenda o acorde no horário exato do clique e a tela via agendarVisual.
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
        if (evento === 'novo-compasso' && opcoes.acompanhar())
            som.tocarAcorde(opcoes.notasDoAcorde(player.atual.value.acorde), hora)
        const quadro = quadroDoPlayer(player, visual.value.golpe)
        relogio.agendarVisual(() => (visual.value = quadro), hora)
        if (evento === 'fim') opcoes.aoFim(player.tocadaInteira())
    })
    const semGolpe = relogio.aoGolpe((golpe, hora) => {
        const g = tocandoMusica(player) ? golpe : -1
        relogio.agendarVisual(() => (visual.value = { ...visual.value, golpe: g }), hora)
    })
    return () => {
        semTempo()
        semGolpe()
    }
}

// #endregion
