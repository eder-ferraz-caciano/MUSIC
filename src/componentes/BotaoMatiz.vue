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

/* #region Botão neutro; ativo ganha borda, fundo translúcido e texto no matiz */
.botao-matiz {
    @apply transicao h-10 shrink-0 whitespace-nowrap rounded-full border border-borda bg-superficie-2 px-4 text-legenda font-semibold text-texto-2 hover:border-borda-forte hover:text-texto active:scale-[0.98];
}
.botao-matiz--ativo,
.botao-matiz--ativo:hover {
    border-color: var(--matiz-400);
    background-color: color-mix(in oklab, var(--matiz-500) 18%, transparent);
    color: var(--matiz-300);
    box-shadow: 0 0 16px -4px color-mix(in oklab, var(--matiz-500) 60%, transparent);
}
/* #endregion */
</style>
