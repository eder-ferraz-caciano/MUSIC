<script setup lang="ts">
import { computed } from 'vue'
import GradeRitmo from '../../../componentes/GradeRitmo.vue'
import SeletorRitmo from '../../../componentes/SeletorRitmo.vue'
import { cabeNoCompasso, type Ritmo } from '../../../compartilhado/ritmos'
import type { UsoPlayerMusica } from '../usePlayerMusica'

// #region Ritmo da música: troca a levada e mostra a batida com o cursor
const props = defineProps<{ player: UsoPlayerMusica; celulaAtual: number }>()
const cabe = (r: Ritmo) => cabeNoCompasso(r, props.player.musica.compasso)
const escolhido = computed({
    get: () => props.player.ritmoId.value,
    set: (id) => props.player.definirRitmo(id),
})
// #endregion
</script>

<template>
    <section class="ritmo-musica" aria-label="Ritmo da música">
        <SeletorRitmo v-model="escolhido" :sugerido="player.musica.ritmo" :filtro="cabe" />
        <GradeRitmo :ritmo="player.ritmo.value" :celula-atual="celulaAtual" />
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão com o seletor e a grade */
.ritmo-musica {
    @apply flex min-w-0 flex-col gap-3 rounded-cartao border border-borda bg-superficie-1 p-3 sm:p-4;
}
/* Celular: a legenda fica na página do ritmo ("Aprender"), para a cifra caber na tela */
@media (width < 40rem) {
    .ritmo-musica :deep(.grade-ritmo__legenda) {
        @apply hidden;
    }
}
/* #endregion */
</style>
