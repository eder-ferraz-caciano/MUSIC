<script setup lang="ts">
import { computed } from 'vue'
import { ehTempoForte, temposDoCompasso, type Compasso } from '../../../../compartilhado/metronomo-calculo'

// Bolinhas dos tempos do compasso; o atual pulsa
const props = defineProps<{ compasso: Compasso; atual: number }>()
const tempos = computed(() => Array.from({ length: temposDoCompasso(props.compasso) }, (_, i) => i))
</script>

<template>
    <ol class="tempos" aria-hidden="true">
        <li
            v-for="t in tempos"
            :key="t"
            class="tempos__ponto"
            :class="{ 'tempos__ponto--forte': ehTempoForte(compasso, t), 'tempos__ponto--atual': t === atual }"
        />
    </ol>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Indicadores de tempo */
.tempos {
    @apply flex flex-wrap justify-center gap-3;
}
.tempos__ponto {
    @apply size-6 rounded-full border border-borda-forte bg-superficie-2 transition-all duration-75 sm:size-8;
}
/* Tempo forte com contorno da marca */
.tempos__ponto--forte {
    @apply border-marca;
}
/* Tempo tocando agora */
.tempos__ponto--atual {
    @apply scale-125 border-texto bg-texto;
}
.tempos__ponto--forte.tempos__ponto--atual {
    @apply border-marca bg-marca shadow-marca;
}
/* #endregion */
</style>
