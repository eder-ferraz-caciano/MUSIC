<script setup lang="ts">
// #region Botão padrão do app (primário, secundário ou fantasma)
withDefaults(
    defineProps<{
        variante?: 'primario' | 'secundario' | 'fantasma'
        tamanho?: 'sm' | 'md'
        ativo?: boolean
        tipo?: 'button' | 'submit'
        forma?: 'controle' | 'pilula'
    }>(),
    { variante: 'secundario', tamanho: 'md', ativo: false, tipo: 'button', forma: 'controle' },
)
// #endregion
</script>

<template>
    <button
        :type="tipo"
        class="botao"
        :class="[`botao--${variante}`, `botao--${tamanho}`, `botao--${forma}`, { 'botao--ativo': ativo }]"
    >
        <slot />
    </button>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Base: ícone + texto, encolhe ao pressionar */
.botao {
    @apply transicao inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-controle font-semibold select-none sm:whitespace-nowrap active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50;
}
.botao :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
.botao--sm {
    @apply min-h-10 min-w-10 px-3 text-legenda;
}
.botao--md {
    @apply min-h-11 px-4 text-sm;
}
/* Forma de pílula para chips de seleção */
.botao--pilula {
    @apply rounded-full;
}
/* #endregion */

/* #region Variantes */
/* Primário: tinta sobre laranja-sol (6.9:1); "afunda" ao pressionar como tecla */
.botao--primario {
    @apply bg-marca font-bold text-tinta shadow-marca hover:bg-marca-clara active:translate-y-[2px] active:scale-100 active:shadow-none;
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
    @apply bg-marca text-tinta;
}
/* #endregion */
</style>
