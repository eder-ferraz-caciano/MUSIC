<script setup lang="ts">
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import Cartao from '../../../../componentes/Cartao.vue'
</script>

<template>
    <Cartao
        titulo="O braço completo"
        subtitulo="Clique em qualquer casa (inclusive à esquerda, nas cordas soltas) para ouvir o som real."
    >
        <BracoGuitarra :frets="22" :show-all-notes="true" :interactive-notes="true" />

        <p class="cartao-braco__nota">
            Esta é a afinação clássica (Standard). No desenho, a corda 6 (embaixo, a mais grave) é afinada em E, e a
            corda 1 (em cima) também em E, porém duas oitavas mais aguda.
        </p>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Nota de rodapé */
.cartao-braco__nota {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
