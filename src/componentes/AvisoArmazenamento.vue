<script setup lang="ts">
import { ref } from 'vue'
import { armazenamentoDisponivel } from '../compartilhado/armazenamento'

// #region Aviso fixo quando o navegador não deixa guardar progresso
const semArmazenamento = ref(!armazenamentoDisponivel())
const fechado = ref(false)
// #endregion
</script>

<template>
    <div v-if="semArmazenamento && !fechado" class="aviso-armazenamento" role="alert">
        <p class="aviso-armazenamento__texto">
            Este navegador não está deixando o app guardar dados: você pode tocar normalmente, mas o progresso some ao
            fechar a página. Libere o armazenamento do site (ou saia da janela anônima) para salvar.
        </p>
        <button type="button" class="aviso-armazenamento__fechar" @click="fechado = true">Entendi</button>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa no topo, na cor de atenção */
.aviso-armazenamento {
    @apply flex flex-wrap items-center gap-3 border-b border-destaque/40 bg-destaque/15 px-4 py-2 text-legenda text-texto;
}
.aviso-armazenamento__texto {
    @apply flex-1;
}
.aviso-armazenamento__fechar {
    @apply rounded-controle border border-borda-forte px-3 py-1 font-semibold;
}
/* #endregion */
</style>
