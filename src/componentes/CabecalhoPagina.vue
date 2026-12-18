<script setup lang="ts">
// #region Cabeçalho único das telas: sobretítulo, título, descrição e ações
defineProps<{ titulo: string; sobretitulo?: string; descricao?: string }>()
// #endregion
</script>

<template>
    <header class="cabecalho-pagina">
        <div class="cabecalho-pagina__textos">
            <p v-if="sobretitulo" class="cabecalho-pagina__sobretitulo">{{ sobretitulo }}</p>
            <h1 class="cabecalho-pagina__titulo">{{ titulo }}</h1>
            <p v-if="descricao || $slots.descricao" class="cabecalho-pagina__descricao">
                <slot name="descricao">{{ descricao }}</slot>
            </p>
        </div>
        <div v-if="$slots.acoes" class="cabecalho-pagina__acoes">
            <slot name="acoes" />
        </div>
    </header>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Cabeçalho */
.cabecalho-pagina {
    @apply flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between;
}
.cabecalho-pagina__textos {
    @apply flex max-w-3xl min-w-0 flex-col gap-2;
}
/* Sobretítulo em uma linha, com reticências (ex.: "Olá, <nome longo>") */
.cabecalho-pagina__sobretitulo {
    @apply truncate text-sobretitulo text-marca-clara uppercase;
}
/* Título display: menor no celular para não quebrar em muitas linhas */
.cabecalho-pagina__titulo {
    @apply text-[1.75rem] leading-[1.15] font-extrabold tracking-tight text-texto sm:text-display;
}
.cabecalho-pagina__descricao {
    @apply text-corpo text-texto-2;
}
.cabecalho-pagina__acoes {
    @apply flex shrink-0 flex-wrap items-center gap-2;
}
/* #endregion */
</style>
