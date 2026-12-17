<script setup lang="ts">
import { RouterView } from 'vue-router'
import SeletorTimbre from './componentes/SeletorTimbre.vue'
</script>

<template>
    <!-- #region Casca do app: rota atual + seletor de timbre flutuante -->
    <div class="app">
        <RouterView />
        <SeletorTimbre />
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "./estilos/principal.css";

/* #region Fundo e tipografia globais */
.app {
    @apply min-h-screen bg-zinc-950 font-sans text-zinc-50 selection:bg-purple-500/30;
}
/* #endregion */
</style>
