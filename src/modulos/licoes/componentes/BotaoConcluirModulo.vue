<script setup lang="ts">
import { CheckCircle } from 'lucide-vue-next'

// #region Propriedades e eventos

/** Botão primário único para concluir qualquer lição. */
withDefaults(defineProps<{ rotulo?: string }>(), { rotulo: 'Concluir Módulo' })
defineEmits<{ concluir: [] }>()

// #endregion
</script>

<template>
    <button type="button" class="botao-concluir" @click="$emit('concluir')">
        <CheckCircle class="botao-concluir__icone" aria-hidden="true" />
        {{ rotulo }}
    </button>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Botão primário (acento roxo) */
.botao-concluir {
    @apply flex items-center gap-2 rounded-xl bg-purple-600 px-8 py-3 font-bold text-white shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all hover:bg-purple-500;
}
.botao-concluir__icone {
    @apply h-5 w-5;
}
/* #endregion */
</style>
