<script setup lang="ts">
import { WifiOff } from 'lucide-vue-next'
import { audio, MENSAGEM_SOM_INDISPONIVEL } from '../compartilhado/audio'

// #region Aviso quando os samples não carregaram (offline ou CDN fora)
const somDisponivel = audio.somDisponivel
// #endregion
</script>

<template>
    <p v-if="!somDisponivel" class="aviso-som" role="status">
        <WifiOff aria-hidden="true" />
        {{ MENSAGEM_SOM_INDISPONIVEL }}
    </p>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa discreta de aviso */
.aviso-som {
    @apply inline-flex items-center gap-2 self-start rounded-controle border border-borda-forte bg-superficie-2 px-3 py-1.5 text-legenda text-texto-2;
}
.aviso-som :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
/* #endregion */
</style>
