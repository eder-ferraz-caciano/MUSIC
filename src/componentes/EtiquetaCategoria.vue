<script setup lang="ts">
import { estiloMatiz, type Matiz } from '../compartilhado/tema/matizes'

// #region Etiqueta pequena com o nome da categoria, colorida pelo matiz
defineProps<{ rotulo: string; matiz: Matiz }>()
// #endregion
</script>

<template>
    <span class="etiqueta" :style="estiloMatiz(matiz)">{{ rotulo }}</span>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Etiqueta */
.etiqueta {
    @apply inline-flex h-5 items-center rounded-full px-2 text-[0.6875rem] font-bold tracking-wide uppercase;
    background-color: color-mix(in oklab, var(--matiz-500) 15%, transparent);
    color: var(--matiz-300);
}
/* #endregion */
</style>
