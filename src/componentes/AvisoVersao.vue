<script setup lang="ts">
import { ref } from 'vue'
import { atualizarApp, versaoNova } from '../compartilhado/versao-nova'
import Botao from './Botao.vue'

// #region Versão nova pronta: atualiza quando o aluno quiser (não corta a música)
const depois = ref(false)
// #endregion
</script>

<template>
    <div v-if="versaoNova && !depois" class="aviso-versao" role="status">
        <p class="aviso-versao__texto">Há uma versão nova do Music.</p>
        <Botao tamanho="sm" variante="primario" @click="atualizarApp">Atualizar</Botao>
        <Botao tamanho="sm" variante="fantasma" @click="depois = true">Depois</Botao>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa no alto da página, no fluxo: não cobre nada */
.aviso-versao {
    @apply flex flex-wrap items-center gap-2 border-b border-borda-forte bg-superficie-2 px-4 py-2;
}
.aviso-versao__texto {
    @apply mr-auto text-legenda text-texto;
}
/* #endregion */
</style>
