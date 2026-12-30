<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { LoaderCircle, WifiOff } from 'lucide-vue-next'
import { audio, avisosSomNaTela, MENSAGEM_SOM_CARREGANDO, MENSAGEM_SOM_INDISPONIVEL } from '../compartilhado/audio'
import { usarDispensaAutomatica } from '../compartilhado/dispensa-automatica'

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
// O botão Banda pode estar fora da tela: a falha dela também sobe para o alto
const bandaFalhou = computed(() => props.global && audio.bandaIncompleta.value)
// #endregion

// #region Dispensa automática do global, para não ficar sobre o conteúdo (o menu Ajustes segue avisando)
const DURACAO_AVISO_MS = 5000
const dispensado = usarDispensaAutomatica(
    () =>
        !props.global
            ? ''
            : carregando.value
              ? 'carregando'
              : visivel.value
                ? 'indisponivel'
                : bandaFalhou.value
                  ? 'banda'
                  : '',
    DURACAO_AVISO_MS,
)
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
    <p v-else-if="bandaFalhou && !dispensado" class="aviso-som aviso-som--global" role="status">
        <WifiOff aria-hidden="true" />
        Parte da banda não carregou. Pare e toque de novo para tentar.
    </p>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa discreta de aviso; a global gruda no alto da janela, sobre o menu, sem cobrir a tela */
.aviso-som {
    @apply inline-flex items-center gap-2 self-start rounded-controle border border-borda-forte bg-superficie-2 px-3 py-1.5 text-legenda text-texto-2;
}
.aviso-som--global {
    @apply pointer-events-none fixed inset-x-0 top-0 z-[55] flex w-full justify-center rounded-none border-x-0 border-t-0 py-2;
}
.aviso-som__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.aviso-som :deep(svg) {
    @apply h-4 w-4 shrink-0;
}
/* #endregion */
</style>
