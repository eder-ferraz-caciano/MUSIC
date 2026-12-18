<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import BatidaAnimada from '../../../componentes/BatidaAnimada.vue'
import { BATIDAS } from '../../../compartilhado/batidas'
import { usarPlayerMusica, type UsoPlayerMusica } from '../usarPlayerMusica'
import type { Musica } from '../musicas.tipos'
import PainelAcordeAtual from './PainelAcordeAtual.vue'
import ControlesPlayer from './ControlesPlayer.vue'
import CifraMusica from './CifraMusica.vue'

// #region Player completo de uma música (estado + metrônomo)
const props = defineProps<{ musica: Musica; modoMicrofone?: boolean }>()
defineSlots<{ microfone?: (escopo: { player: UsoPlayerMusica }) => unknown }>()

const player = usarPlayerMusica(props.musica)
watchEffect(() => (player.modoMicrofone.value = !!props.modoMicrofone))

// A animação começa no 1º tempo real (depois da contagem) e usa o próprio relógio
const batidaTocando = computed(
    () => player.tocando.value && player.contagem.value === 0 && player.tempoNoCompasso.value >= 0,
)
defineExpose({ player })
// #endregion
</script>

<template>
    <div class="player-musica">
        <header class="player-musica__cabecalho">
            <h1 class="player-musica__titulo">{{ musica.titulo }}</h1>
            <p class="player-musica__origem">{{ musica.origem }}</p>
        </header>
        <div class="player-musica__palco">
            <PainelAcordeAtual
                :atual="player.atual.value.acorde"
                :proximo="player.proximo.value?.acorde ?? null"
                :contagem="player.contagem.value"
                :tempo-no-compasso="player.tempoNoCompasso.value"
                :tempos="musica.compasso"
            />
            <ControlesPlayer :player="player" />
            <slot name="microfone" :player="player" />
        </div>
        <div class="player-musica__corpo">
            <CifraMusica
                class="player-musica__cifra"
                :musica="musica"
                :plano="player.plano"
                :indice-atual="player.indice.value"
                :loop="player.loop.value"
                @escolher="player.irPara"
            />
            <BatidaAnimada
                class="player-musica__batida"
                :padrao="BATIDAS[musica.batida]"
                :bpm="player.bpm.value"
                :tocando="batidaTocando"
            />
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
.player-musica__corpo {
    @apply grid gap-4 lg:grid-cols-[1fr_20rem];
}
.player-musica__cifra {
    @apply order-2 lg:order-1;
}
.player-musica__batida {
    @apply order-1 lg:order-2;
}
/* #endregion */
</style>
