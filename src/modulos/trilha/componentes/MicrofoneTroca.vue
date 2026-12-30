<script setup lang="ts">
import { erroDoMicrofone } from '../../../compartilhado/microfone'
import { Mic, MicOff } from 'lucide-vue-next'
import type { useTrocaPeloMicrofone } from '../useTrocaPeloMicrofone'

// #region Status ("ouvindo G") ou botão de ligar o microfone no treino de troca
defineProps<{
    microfone: ReturnType<typeof useTrocaPeloMicrofone>
    de: string
    para: string
    parte: 'status' | 'botao'
}>()
// #endregion
</script>

<template>
    <p v-if="parte === 'status' && microfone.ligado.value" class="mic-troca__ouvindo" aria-live="polite">
        <Mic aria-hidden="true" />
        {{
            microfone.soando.value
                ? `Ouvindo ${microfone.soando.value === 'de' ? de : para}`
                : 'Ouvindo… toque o acorde'
        }}
    </p>
    <template v-else-if="parte === 'botao'">
        <button
            type="button"
            class="mic-troca__botao"
            :aria-pressed="microfone.ligado.value"
            @click="microfone.alternar"
        >
            <component :is="microfone.ligado.value ? MicOff : Mic" aria-hidden="true" />
            {{ microfone.ligado.value ? 'Desligar microfone' : 'Contar pelo microfone' }}
        </button>
        <p v-if="erroDoMicrofone(microfone.estado.value)" class="mic-troca__aviso" role="alert">
            {{ erroDoMicrofone(microfone.estado.value)!.titulo }}: enquanto isso, conte pelo botão.
        </p>
    </template>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Botão de alternar e status em bronze */
.mic-troca__botao {
    @apply alvo-toque gap-2 rounded-controle border border-borda-forte px-4 text-sm font-semibold text-texto-2 hover:text-texto aria-pressed:border-marca aria-pressed:text-marca-clara;
}
.mic-troca__botao :deep(svg),
.mic-troca__ouvindo :deep(svg) {
    @apply h-4 w-4;
}
.mic-troca__ouvindo {
    @apply inline-flex items-center gap-2 font-mono text-lg text-destaque;
}
.mic-troca__aviso {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
