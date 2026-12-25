<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { WifiOff } from 'lucide-vue-next'
import { audio, avisosSomNaTela, MENSAGEM_SOM_INDISPONIVEL } from '../compartilhado/audio'

// #region Aviso quando os samples não carregaram (offline ou CDN fora)
// O global (na casca do app) só aparece em telas que não têm um aviso próprio
const props = defineProps<{ global?: boolean }>()

onMounted(() => {
    if (!props.global) avisosSomNaTela.value++
})
onBeforeUnmount(() => {
    if (!props.global) avisosSomNaTela.value--
})

const visivel = computed(() => !audio.somDisponivel.value && (!props.global || avisosSomNaTela.value === 0))
// #endregion
</script>

<template>
    <p v-if="visivel" :class="global ? 'aviso-som aviso-som--global' : 'aviso-som'" role="status">
        <WifiOff aria-hidden="true" />
        {{ MENSAGEM_SOM_INDISPONIVEL }}
    </p>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa discreta de aviso; a global flutua no rodapé */
.aviso-som {
    @apply inline-flex items-center gap-2 self-start rounded-controle border border-borda-forte bg-superficie-2 px-3 py-1.5 text-legenda text-texto-2;
}
.aviso-som--global {
    @apply fixed bottom-4 left-1/2 z-50 -translate-x-1/2 shadow-lg;
}
.aviso-som :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
/* #endregion */
</style>
