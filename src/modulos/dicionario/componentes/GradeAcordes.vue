<script setup lang="ts">
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import type { DictChord } from '../dados/acordes'
import { useEstadoDicionario } from '../dicionario.estado'

// #region Grade de diagramas clicáveis (tocar ao clicar)
defineProps<{ acordes: readonly DictChord[] }>()
const { acordeSelecionado, tocarAcorde } = useEstadoDicionario()
// #endregion
</script>

<template>
    <div class="grade-acordes">
        <DiagramaAcorde
            v-for="c in acordes"
            :key="c.id"
            :chord="c"
            :selected="acordeSelecionado?.id === c.id"
            @click="tocarAcorde(c)"
        />
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Grade responsiva de cartões de ~136px */
.grade-acordes {
    @apply grid grid-cols-[repeat(auto-fill,minmax(min(8.5rem,100%),1fr))] gap-3;
}
/* #endregion */
</style>
