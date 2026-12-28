<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { LoaderCircle, WifiOff } from 'lucide-vue-next'
import { audio, avisosSomNaTela, MENSAGEM_SOM_CARREGANDO, MENSAGEM_SOM_INDISPONIVEL } from '../compartilhado/audio'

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
// Rede lenta: o global avisa que os sons estão chegando (o primeiro toque espera por eles)
const carregando = computed(() => props.global && audio.carregando.value)
// #endregion

// #region Dispensa automática do global, para não ficar sobre os botões (o menu Ajustes segue avisando)
const DURACAO_AVISO_MS = 5000
const dispensado = ref(false)
let relogio: ReturnType<typeof setTimeout> | undefined
watch(
    () => (carregando.value ? 'carregando' : visivel.value ? 'indisponivel' : ''),
    (estado) => {
        clearTimeout(relogio)
        dispensado.value = false
        if (props.global && estado) relogio = setTimeout(() => (dispensado.value = true), DURACAO_AVISO_MS)
    },
    { immediate: true },
)
onBeforeUnmount(() => clearTimeout(relogio))
// #endregion
</script>

<template>
    <p v-if="carregando && !dispensado" class="aviso-som aviso-som--global" role="status">
        <LoaderCircle class="aviso-som__girando" aria-hidden="true" />
        {{ MENSAGEM_SOM_CARREGANDO }}
    </p>
    <p v-else-if="visivel && !dispensado" :class="global ? 'aviso-som aviso-som--global' : 'aviso-som'" role="status">
        <WifiOff aria-hidden="true" />
        {{ MENSAGEM_SOM_INDISPONIVEL }}
    </p>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa discreta de aviso; a global flutua acima da barra de abas do celular e não bloqueia toques */
.aviso-som {
    @apply inline-flex items-center gap-2 self-start rounded-controle border border-borda-forte bg-superficie-2 px-3 py-1.5 text-legenda text-texto-2;
}
.aviso-som--global {
    @apply pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 shadow-lg md:bottom-4;
}
.aviso-som__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.aviso-som :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
/* #endregion */
</style>
