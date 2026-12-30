<script setup lang="ts">
import { computed, ref } from 'vue'
import { MELODIAS, melodiaPorId } from '../../../../compartilhado/melodias/melodias.dados'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import MelodiaGuiada from './MelodiaGuiada.vue'

// #region Aula 3: melodias só com a mão direita, da parada à que se move
const escolhida = ref(MELODIAS[0]!.id)
const melodia = computed(() => melodiaPorId(escolhida.value))
const OPCOES = MELODIAS.map((m) => ({ id: m.id, rotulo: m.titulo }))
const DICAS: Record<string, string> = {
    'ode-a-alegria': 'A mão não sai do lugar: cinco dedos bastam.',
    'brilha-estrelinha': 'Depois da nota mais aguda, a mão escorrega um pouco. Olhe o número do dedo.',
    'amazing-grace': 'A mão abre, sobe e volta. Aprenda em pedaços pequenos antes de juntar.',
}
// #endregion
</script>

<template>
    <Cartao
        id="exercicio"
        titulo="Toque a melodia"
        subtitulo="Ouça uma vez. Depois toque: o app espera a tecla certa, sem pressa."
    >
        <SeletorOpcoes v-model="escolhida" rotulo="Melodia" :opcoes="OPCOES" />
        <p class="aula-melodias__texto">{{ DICAS[melodia.id] }}</p>
        <MelodiaGuiada :notas="melodia.notas" :bpm="melodia.bpm" />
        <p class="aula-melodias__origem">{{ melodia.origem }}</p>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Dica e origem */
.aula-melodias__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
.aula-melodias__origem {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
