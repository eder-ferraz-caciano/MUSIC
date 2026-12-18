<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
    <!-- #region Casca do app: rota atual -->
    <div class="app">
        <RouterView />
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "./estilos/principal.css";

/* #region Fundo e tipografia globais */
.app {
    @apply min-h-screen;
}
/* #endregion */
</style>
