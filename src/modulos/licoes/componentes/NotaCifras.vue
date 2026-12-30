<script setup lang="ts">
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import Botao from '../../../componentes/Botao.vue'

// #region Para quem ainda não lê cifra: o que cada letra quer dizer, e a troca para Dó Ré Mi na hora
const preferencias = usePreferencias()
// #endregion
</script>

<template>
    <div v-if="preferencias.notacao === 'letras'" class="nota-cifras">
        <p class="nota-cifras__texto">
            As letras são nomes de notas: C é Dó, D é Ré, E é Mi, F é Fá, G é Sol, A é Lá e B é Si.
        </p>
        <Botao tamanho="sm" @click="preferencias.notacao = 'solfejo'">Prefiro ler Dó Ré Mi</Botao>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Aviso discreto acima da aula */
.nota-cifras {
    @apply flex flex-wrap items-center gap-3 rounded-controle border border-borda bg-superficie-1 p-3;
}
.nota-cifras__texto {
    @apply text-legenda text-texto-2;
}
/* #endregion */
</style>
