<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef, watchEffect } from 'vue'
import { useSeguirCompasso } from '../useSeguirCompasso'
import { usePlayerMusica, type UsoPlayerMusica } from '../usePlayerMusica'
import { proximoIndice, type Velocidade } from '../musicas.player'
import type { Musica } from '../musicas.tipos'
import { ehEspacoLivre } from '../../../compartilhado/atalhos'
import AvisoSom from '../../../componentes/AvisoSom.vue'
import PainelAcordeAtual from './PainelAcordeAtual.vue'
import ControlesPlayer from './ControlesPlayer.vue'
import CifraMusica from './CifraMusica.vue'
import RitmoMusica from './RitmoMusica.vue'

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

// #region Atalho: espaço toca/pausa (ignorado em campos e botões)
const aoTeclar = (e: KeyboardEvent) => {
    if (!ehEspacoLivre(e)) return
    e.preventDefault()
    if (player.tocando.value || player.preparando.value) player.pausar()
    else void player.tocar()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar))
// #endregion

// #region Página acompanha o compasso da vez
const raiz = useTemplateRef('raiz')
const { seguindo } = useSeguirCompasso(raiz, () => quadro.value.indice, player.tocando)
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
                class="player-musica__acorde"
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
                :seguir="seguindo || !player.tocando.value"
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
/* Telas maiores: só o acorde fica preso; os controles rolam (contents tira o limite do palco) */
@media (width >= 40rem) and (height >= 40rem) {
    .player-musica__palco {
        @apply contents;
    }
    .player-musica__acorde {
        @apply sticky top-14 z-20;
    }
}
.player-musica__corpo {
    @apply grid gap-4 pb-28 sm:pb-0 lg:grid-cols-[1fr_20rem] lg:items-start;
}
/* Painel "Mais" aberto cobre o rodapé: folga extra para a última linha subir */
@media (width < 40rem) {
    .player-musica:has(.controles__ajustes--aberto) .player-musica__corpo {
        @apply pb-80;
    }
}
.player-musica__cifra {
    @apply order-2 lg:order-1;
}
.player-musica__batida {
    @apply order-1 self-start lg:order-2;
}
/* #endregion */
</style>
