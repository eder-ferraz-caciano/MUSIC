<script setup lang="ts">
import { computed, useTemplateRef, watch, watchEffect } from 'vue'
import { usePlayerMusica, type UsoPlayerMusica } from '../usePlayerMusica'
import { proximoIndice, type Velocidade } from '../musicas.player'
import type { Musica } from '../musicas.tipos'
import AvisoSom from '../../../componentes/AvisoSom.vue'
import PainelAcordeAtual from './PainelAcordeAtual.vue'
import ControlesPlayer from './ControlesPlayer.vue'
import CifraMusica from './CifraMusica.vue'
import RitmoMusica from './RitmoMusica.vue'

const ALTURA_RODAPE_PX = 120
const TOPO_FIXO_PX = 60

// #region Player completo de uma música (estado + metrônomo)
const props = defineProps<{ musica: Musica; modoMicrofone?: boolean; velocidade?: Velocidade }>()
defineSlots<{ microfone?: (escopo: { player: UsoPlayerMusica }) => unknown }>()

const player = usePlayerMusica(props.musica, props.velocidade)
watchEffect(() => (player.modoMicrofone.value = !!props.modoMicrofone))
// Tela lê o quadro escrito no horário do áudio (cifra e batida no mesmo relógio do clique)
const quadro = player.quadro
const proximo = computed(() => {
    const i = proximoIndice(quadro.value.indice, player.plano.length, player.loop.value)
    return i === null ? null : player.plano[i]!.acorde
})
defineExpose({ player })
// #endregion

// #region Celular: ao tocar, traz a batida e a cifra para a tela se o compasso da vez estiver escondido
const raiz = useTemplateRef('raiz')
watch(player.tocando, (tocando) => {
    if (!tocando || !window.matchMedia('(width < 40rem)').matches) return
    const palco = raiz.value?.querySelector('.player-musica__palco')
    const compasso = raiz.value?.querySelector(`[data-indice="${quadro.value.indice}"]`)
    const corpo = raiz.value?.querySelector<HTMLElement>('.player-musica__corpo')
    if (!palco || !compasso || !corpo) return
    const { top, bottom } = compasso.getBoundingClientRect()
    // A barra de tocar e o menu cobrem o rodapé
    if (top > palco.getBoundingClientRect().bottom && bottom < window.innerHeight - ALTURA_RODAPE_PX) return
    corpo.style.scrollMarginTop = `${TOPO_FIXO_PX + palco.clientHeight}px`
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    corpo.scrollIntoView({ block: 'start', behavior: reduzir ? 'auto' : 'smooth' })
})
// #endregion
</script>

<template>
    <div ref="raiz" class="player-musica">
        <header class="player-musica__cabecalho">
            <h1 class="player-musica__titulo">{{ musica.titulo }}</h1>
            <p class="player-musica__origem">{{ musica.origem }}</p>
        </header>
        <div class="player-musica__palco">
            <PainelAcordeAtual
                :atual="player.plano[quadro.indice]!.acorde"
                :proximo="proximo"
                :contagem="quadro.contagem"
                :tempo-no-compasso="quadro.tempoNoCompasso"
                :tempos="musica.compasso"
            />
            <ControlesPlayer :player="player" />
        </div>
        <AvisoSom />
        <slot name="microfone" :player="player" />
        <div class="player-musica__corpo">
            <CifraMusica
                class="player-musica__cifra"
                :musica="musica"
                :plano="player.plano"
                :indice-atual="quadro.indice"
                :loop="player.loop.value"
                @escolher="player.irPara"
            />
            <RitmoMusica class="player-musica__batida" :player="player" :celula-atual="quadro.golpe" />
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Layout: palco (acorde + controles) em cima, cifra e batida abaixo */
.player-musica {
    @apply flex flex-col gap-4 sm:gap-6;
}
.player-musica__titulo {
    @apply text-titulo font-bold text-texto sm:text-display;
}
.player-musica__origem {
    @apply text-legenda text-texto-3;
}
.player-musica__palco {
    @apply flex flex-col gap-3;
}
/* Celular: o acorde da vez fica preso no topo enquanto a cifra rola */
@media (width < 40rem) {
    .player-musica__palco {
        @apply sticky top-14 z-20 -mx-4 bg-fundo px-4 py-2;
    }
}
.player-musica__corpo {
    @apply grid gap-4 pb-28 sm:pb-0 lg:grid-cols-[1fr_20rem] lg:items-start;
}
.player-musica__cifra {
    @apply order-2 lg:order-1;
}
.player-musica__batida {
    @apply order-1 self-start lg:sticky lg:top-20 lg:order-2;
}
/* #endregion */
</style>
