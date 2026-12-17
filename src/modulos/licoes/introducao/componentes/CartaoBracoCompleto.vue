<script setup lang="ts">
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
</script>

<template>
    <section class="cartao-braco">
        <h3 class="cartao-braco__titulo">
            <span class="cartao-braco__barra" aria-hidden="true"></span>
            O Braço Completo (Todas as Notas)
        </h3>
        <p class="cartao-braco__aviso">
            🎵 Interativo! Clique em qualquer casa (inclusive fora do braço à esquerda para cordas soltas) para ouvir o
            som real da guitarra!
        </p>

        <BracoGuitarra :frets="22" :show-all-notes="true" :interactive-notes="true" />

        <p class="cartao-braco__nota">
            Esta é a afinação clássica (Standard). Corda 6 (mais em cima, grave) afinada em E, até a corda 1 afinada em
            e (mesma nota E porem mais aguda).
        </p>
    </section>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Cartão do braço completo */
.cartao-braco {
    @apply relative mb-12 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl;
}
.cartao-braco__titulo {
    @apply mb-4 flex items-center gap-2 text-xl font-bold;
}
.cartao-braco__barra {
    @apply block h-8 w-2 rounded-full bg-purple-500;
}
.cartao-braco__aviso {
    @apply mb-6 animate-pulse text-sm font-bold text-green-400;
}
.cartao-braco__nota {
    @apply mt-4 text-sm text-zinc-500;
}
/* #endregion */
</style>
