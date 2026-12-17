<script setup lang="ts">
import type { Component } from 'vue'

// #region Mensagem para listas sem resultado
defineProps<{ titulo: string; texto?: string; icone?: Component }>()
// #endregion
</script>

<template>
    <div class="estado-vazio" role="status">
        <component :is="icone" v-if="icone" class="estado-vazio__icone" aria-hidden="true" />
        <p class="estado-vazio__titulo">{{ titulo }}</p>
        <p v-if="texto" class="estado-vazio__texto">{{ texto }}</p>
        <slot />
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Bloco centralizado e tracejado */
.estado-vazio {
    @apply flex flex-col items-center gap-2 rounded-cartao border border-dashed border-borda-forte px-6 py-16 text-center;
}
.estado-vazio__icone {
    @apply mb-2 h-8 w-8 text-texto-3;
}
.estado-vazio__titulo {
    @apply text-subtitulo text-texto;
}
.estado-vazio__texto {
    @apply max-w-sm text-corpo text-texto-3;
}
/* #endregion */
</style>
