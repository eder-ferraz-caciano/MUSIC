<script setup lang="ts">
import { estiloMatiz, type Matiz } from '../compartilhado/tema/matizes'

// #region Botão de alternância colorido por um matiz do tema
defineProps<{ matiz: Matiz; ativo: boolean }>()
// #endregion
</script>

<template>
    <button
        type="button"
        class="botao-matiz"
        :class="{ 'botao-matiz--ativo': ativo }"
        :style="estiloMatiz(matiz)"
        :aria-pressed="ativo"
    >
        <slot />
    </button>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Botão neutro; ativo ganha fundo e brilho no matiz */
.botao-matiz {
    @apply rounded-xl bg-zinc-950 px-4 py-2 text-xs font-bold text-zinc-400 transition-all hover:text-white;
}
.botao-matiz--ativo {
    @apply text-white;
    background-color: var(--matiz-500);
    box-shadow: 0 0 15px color-mix(in oklab, var(--matiz-500) 50%, transparent);
}
/* #endregion */
</style>
