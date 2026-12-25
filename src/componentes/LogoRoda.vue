<script setup lang="ts">
// #region Marca "Roda": boca do violão (roseta) cortada pelas seis cordas
withDefaults(defineProps<{ tamanho?: number }>(), { tamanho: 32 })
const CORDAS = [10, 14, 18, 22, 26, 30]
// #endregion
</script>

<template>
    <svg class="logo-roda" :width="tamanho" :height="tamanho" viewBox="0 0 40 40" aria-hidden="true">
        <circle class="logo-roda__tampo" cx="20" cy="20" r="19" />
        <circle class="logo-roda__roseta" cx="20" cy="20" r="13.5" />
        <circle class="logo-roda__boca" cx="20" cy="20" r="10" />
        <line v-for="x in CORDAS" :key="x" class="logo-roda__corda" :x1="x" y1="3" :x2="x" y2="37" />
    </svg>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Desenho: tampo laranja, roseta e boca escuras, cordas de bronze */
.logo-roda {
    @apply shrink-0;
}
.logo-roda__tampo {
    fill: var(--color-marca);
}
.logo-roda__roseta {
    fill: none;
    stroke: var(--color-tinta);
    stroke-width: 1.6;
    stroke-dasharray: 1.4 1.6;
}
.logo-roda__boca {
    fill: var(--color-tinta);
}
.logo-roda__corda {
    stroke: var(--color-destaque);
    stroke-width: 0.9;
    stroke-linecap: round;
}
/* #endregion */
</style>
