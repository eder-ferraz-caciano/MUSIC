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
    @apply flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between;
}
.cabecalho-pagina__textos {
    @apply flex max-w-3xl min-w-0 flex-col gap-2;
}
/* Texto com largura mínima de leitura: se os botões não couberem ao lado, descem */
@media (width >= 40rem) {
    .cabecalho-pagina__textos {
        flex: 1 1 22rem;
    }
}
/* Sobretítulo: voz do professor, itálico serifado (ex.: "Olá, <nome longo>") */
.cabecalho-pagina__sobretitulo {
    @apply font-serifa wrap-anywhere text-lg text-marca-clara italic;
}
/* Título display pesado; as seis cordas sublinham o título */
.cabecalho-pagina__titulo {
    @apply relative pb-4 font-display text-[min(2.1rem,11.5vw)] leading-[0.95] wrap-anywhere font-black tracking-[-0.04em] text-texto sm:text-display;
}
.cabecalho-pagina__titulo::after {
    @apply absolute bottom-0 left-0 h-[11px] w-24;
    content: '';
    background-image: repeating-linear-gradient(180deg, var(--color-destaque) 0 1px, transparent 1px 2px);
    opacity: 0.6;
}
.cabecalho-pagina__descricao {
    @apply text-corpo text-texto-2;
}
.cabecalho-pagina__acoes {
    @apply flex max-w-full min-w-0 flex-wrap items-center gap-2 sm:shrink-0;
}
/* #endregion */
</style>
