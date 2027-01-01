<script setup lang="ts">
import { computed } from 'vue'
import { TOLERANCIA_CENTS } from '../compartilhado/afinacao-mic'

// Ponteiro de -50 a +50 cents; null deixa o ponteiro no centro, apagado
// `tolerancia`: a voz aceita uma faixa maior que a corda
const props = withDefaults(defineProps<{ cents: number | null; tolerancia?: number }>(), {
    tolerancia: TOLERANCIA_CENTS,
})

const limitados = computed(() => Math.max(-50, Math.min(50, props.cents ?? 0)))
const posicao = computed(() => `${50 + limitados.value}%`)
const afinado = computed(() => props.cents !== null && Math.abs(props.cents) <= props.tolerancia)
const zona = computed(() => `${props.tolerancia * 2}%`)
</script>

<template>
    <div
        class="medidor"
        role="meter"
        aria-label="Desvio em cents"
        aria-valuemin="-50"
        aria-valuemax="50"
        :aria-valuenow="Math.round(limitados)"
        :aria-valuetext="cents === null ? 'Sem som' : `${Math.round(cents)} cents`"
    >
        <!-- #region Trilho com zona afinada e ponteiro -->
        <div class="medidor__trilho">
            <span class="medidor__zona" :style="{ width: zona }" />
            <span
                class="medidor__ponteiro"
                :class="{ 'medidor__ponteiro--afinado': afinado, 'medidor__ponteiro--inativo': cents === null }"
                :style="{ left: posicao }"
            />
        </div>
        <div class="medidor__escala" aria-hidden="true">
            <span>−50</span>
            <span>0</span>
            <span>+50</span>
        </div>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Medidor de cents */
.medidor {
    @apply w-full max-w-md;
}
/* Trilho com marca central */
.medidor__trilho {
    @apply relative h-12 rounded-controle border border-borda bg-superficie-2;
}
/* Faixa verde da tolerância no centro */
.medidor__zona {
    @apply absolute inset-y-0 left-1/2 -translate-x-1/2 bg-sucesso/25;
}
/* Ponteiro que desliza com transição suave */
.medidor__ponteiro {
    @apply absolute inset-y-1 w-1 -translate-x-1/2 rounded-full bg-destaque transition-all duration-150 ease-out;
}
.medidor__ponteiro--afinado {
    @apply bg-sucesso;
}
.medidor__ponteiro--inativo {
    @apply opacity-30;
}
.medidor__escala {
    @apply mt-1 flex justify-between text-legenda text-texto-3;
}
/* #endregion */
</style>
