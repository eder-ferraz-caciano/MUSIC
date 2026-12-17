<script setup lang="ts">
// #region Botão padrão do app (primário, secundário ou fantasma)
withDefaults(
    defineProps<{
        variante?: 'primario' | 'secundario' | 'fantasma'
        tamanho?: 'sm' | 'md'
        ativo?: boolean
    }>(),
    { variante: 'secundario', tamanho: 'md', ativo: false },
)
// #endregion
</script>

<template>
    <button type="button" class="botao" :class="[`botao--${variante}`, `botao--${tamanho}`, { 'botao--ativo': ativo }]">
        <slot />
    </button>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Base: ícone + texto, encolhe ao pressionar */
.botao {
    @apply transicao inline-flex shrink-0 items-center justify-center gap-2 rounded-controle font-semibold whitespace-nowrap select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50;
}
.botao :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
.botao--sm {
    @apply h-9 px-3 text-legenda;
}
.botao--md {
    @apply h-10 px-4 text-sm;
}
/* #endregion */

/* #region Variantes */
/* Primário: ação principal (branco sobre violeta 600 = 5.7:1) */
.botao--primario {
    @apply bg-marca-escura text-white shadow-marca hover:bg-marca;
}
.botao--secundario {
    @apply border border-borda bg-superficie-2 text-texto hover:border-borda-forte hover:bg-superficie-3;
}
.botao--fantasma {
    @apply text-texto-2 hover:bg-superficie-2 hover:text-texto;
}
/* Ativo (alternância): realce da marca */
.botao--ativo,
.botao--ativo:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.botao--primario.botao--ativo {
    @apply bg-marca text-white;
}
/* #endregion */
</style>
