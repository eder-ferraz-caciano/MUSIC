<script setup lang="ts">
// #region Superfície padrão de conteúdo
withDefaults(
    defineProps<{
        titulo?: string
        subtitulo?: string
        variante?: 'padrao' | 'destaque' | 'interativo' | 'papel'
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
    @apply p-[min(1.25rem,6.25vw)] sm:p-6;
}
/* Destaque: filete laranja à esquerda (marcador de página), sem brilho */
.cartao--destaque {
    @apply border-borda-forte;
    box-shadow: inset 3px 0 0 var(--color-marca);
}
/* Papel: folha de caderno de cifras (creme, tinta escura) para o que é do aluno */
.cartao--papel {
    @apply border-transparent bg-papel text-tinta;
    background-image: repeating-linear-gradient(180deg, transparent 0 27px, rgb(29 23 18 / 0.07) 27px 28px);
}
.cartao--papel .cartao__titulo {
    @apply text-tinta;
}
.cartao--papel .cartao__subtitulo {
    @apply text-tinta/70;
}
/* Interativo: sobe 2px e realça a borda no hover (o clique fica no botão interno) */
.cartao--interativo {
    @apply transicao text-left hover:-translate-y-0.5 hover:border-borda-forte hover:bg-superficie-2 active:translate-y-0;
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
    @apply font-display text-titulo wrap-anywhere text-texto;
}
.cartao__subtitulo {
    @apply text-legenda text-texto-3;
}
/* Ações: quebram linha e ocupam a largura no celular */
.cartao__acoes {
    @apply flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto;
}
/* #endregion */
</style>
