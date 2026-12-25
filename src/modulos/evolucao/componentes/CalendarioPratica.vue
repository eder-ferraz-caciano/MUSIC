<script setup lang="ts">
import { computed } from 'vue'
import { calendarioPratica } from '../evolucao'

// #region Calendário das últimas 12 semanas: um quadrado por dia praticado
const props = defineProps<{ dias: readonly string[]; hoje: string }>()
const quadros = computed(() => calendarioPratica(props.dias, props.hoje))
const total = computed(() => quadros.value.filter((q) => q.praticou).length)
const legenda = computed(() => `${total.value} ${total.value === 1 ? 'dia' : 'dias'} de prática nas últimas 12 semanas`)
// #endregion
</script>

<template>
    <figure class="calendario">
        <div class="calendario__grade" role="img" :aria-label="legenda">
            <span
                v-for="q in quadros"
                :key="q.data"
                class="calendario__dia"
                :class="{ 'calendario__dia--praticou': q.praticou }"
                :title="`${q.data}${q.praticou ? ' · praticou' : ''}`"
            />
        </div>
        <figcaption class="calendario__legenda">{{ legenda }}</figcaption>
    </figure>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Colunas = semanas, linhas = dias */
.calendario__grade {
    @apply grid w-max grid-flow-col grid-rows-7 gap-1;
}
.calendario__dia {
    @apply h-3.5 w-3.5 rounded-[3px] bg-superficie-3 sm:h-4 sm:w-4;
}
.calendario__dia--praticou {
    @apply bg-marca;
}
.calendario__legenda {
    @apply mt-3 text-legenda text-texto-3;
}
/* #endregion */
</style>
