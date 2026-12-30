<script setup lang="ts">
// #region Legenda das duas cores dos diagramas e da mão
// #endregion
</script>

<template>
    <ul class="legenda-diagrama" aria-label="Legenda do diagrama">
        <li class="legenda-diagrama__item">
            <span class="legenda-diagrama__ponto legenda-diagrama__ponto--tonica" aria-hidden="true">1</span>
            Tônica: a nota que dá nome ao acorde
        </li>
        <li class="legenda-diagrama__item">
            <span class="legenda-diagrama__ponto" aria-hidden="true">1</span>
            Outros dedos (o número diz qual dedo)
        </li>
        <li class="legenda-diagrama__item">
            <span class="legenda-diagrama__marca" aria-hidden="true">×</span>
            corda que não toca ·
            <span class="legenda-diagrama__marca" aria-hidden="true">○</span>
            corda solta
        </li>
        <li class="legenda-diagrama__item">
            <span class="legenda-diagrama__marca" aria-hidden="true">3ª</span>
            ao lado do desenho: a casa em que ele começa
        </li>
    </ul>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Três itens em linha, com as mesmas bolinhas do diagrama */
.legenda-diagrama {
    @apply mt-3 flex flex-wrap gap-x-6 gap-y-2 text-legenda text-texto-2;
}
.legenda-diagrama__item {
    @apply flex items-center gap-2;
}
.legenda-diagrama__ponto {
    @apply grid size-5 place-items-center rounded-full bg-texto text-[10px] font-extrabold text-fundo;
}
.legenda-diagrama__ponto--tonica {
    @apply bg-marca text-papel;
}
.legenda-diagrama__marca {
    @apply font-bold text-texto-3;
}
/* #endregion */
</style>
