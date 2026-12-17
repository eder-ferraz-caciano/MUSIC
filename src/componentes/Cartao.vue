<script setup lang="ts">
// #region Superfície padrão de conteúdo
withDefaults(
    defineProps<{
        titulo?: string
        subtitulo?: string
        variante?: 'padrao' | 'destaque' | 'interativo'
        espacamento?: 'md' | 'lg'
        tag?: string
    }>(),
    { titulo: undefined, subtitulo: undefined, variante: 'padrao', espacamento: 'lg', tag: 'section' },
)
// #endregion
</script>

<template>
    <component :is="tag" class="cartao" :class="[`cartao--${variante}`, `cartao--${espacamento}`]">
        <div v-if="titulo || $slots.acoes" class="cartao__cabecalho">
            <div class="cartao__textos">
                <h2 v-if="titulo" class="cartao__titulo">{{ titulo }}</h2>
                <p v-if="subtitulo" class="cartao__subtitulo">{{ subtitulo }}</p>
            </div>
            <div v-if="$slots.acoes" class="cartao__acoes"><slot name="acoes" /></div>
        </div>
        <slot />
    </component>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Base e variantes */
.cartao {
    @apply relative flex flex-col gap-4 rounded-cartao border border-borda bg-superficie-1;
}
.cartao--md {
    @apply p-4;
}
.cartao--lg {
    @apply p-5 sm:p-6;
}
/* Destaque: leve brilho da marca no topo */
.cartao--destaque {
    @apply border-marca/30;
    background-image: linear-gradient(180deg, rgb(139 92 246 / 0.1), transparent 60%);
}
/* Interativo: sobe 2px e realça a borda no hover */
.cartao--interativo {
    @apply transicao cursor-pointer text-left hover:-translate-y-0.5 hover:border-borda-forte hover:bg-superficie-2 active:translate-y-0;
}
/* #endregion */

/* #region Cabeçalho do cartão */
.cartao__cabecalho {
    @apply flex flex-wrap items-start justify-between gap-3;
}
.cartao__textos {
    @apply flex min-w-0 flex-col gap-1;
}
.cartao__titulo {
    @apply text-titulo text-texto;
}
.cartao__subtitulo {
    @apply text-legenda text-texto-3;
}
.cartao__acoes {
    @apply flex shrink-0 items-center gap-2;
}
/* #endregion */
</style>
