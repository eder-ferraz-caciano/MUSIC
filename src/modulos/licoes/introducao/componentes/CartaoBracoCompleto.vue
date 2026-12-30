<script setup lang="ts">
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'

const preferencias = usePreferencias()
</script>

<template>
    <Cartao
        titulo="O braço completo"
        :subtitulo="`Toque em qualquer casa (inclusive à ${preferencias.canhoto ? 'direita' : 'esquerda'}, nas cordas soltas) para ouvir o som real.`"
    >
        <BracoGuitarra :frets="22" :show-all-notes="true" :interactive-notes="true" />

        <p class="cartao-braco__nota">
            Esta é a afinação padrão, a mais usada. No desenho, a corda 6 (embaixo, a mais grave) é afinada em
            {{ preferencias.rotulo('E') }}, e a corda 1 (em cima) também em {{ preferencias.rotulo('E') }}, porém duas
            oitavas mais aguda.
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
