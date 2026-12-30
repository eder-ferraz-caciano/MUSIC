<script setup lang="ts">
import { computed } from 'vue'
import { progressoMeta, textoMeta, UNIDADE_TREINO } from '../compartilhado/treino/meta'

// #region Barra "Meta de hoje N/M" (treino e Painel)
const props = withDefaults(defineProps<{ feitas: number; meta: number; unidade?: string }>(), {
    unidade: UNIDADE_TREINO,
})
const percentual = computed(() => Math.min(100, Math.round((props.feitas / Math.max(1, props.meta)) * 100)))
const batida = computed(() => progressoMeta(props.feitas, props.meta).batida)
// #endregion
</script>

<template>
    <div class="barra-meta">
        <p class="barra-meta__texto">
            <span>Meta de hoje ({{ unidade }})</span>
            <span class="barra-meta__numeros">{{ textoMeta(feitas, meta) }}</span>
        </p>
        <div
            class="barra-meta__trilho"
            role="progressbar"
            aria-label="Meta diária de respostas"
            :aria-valuenow="Math.min(feitas, meta)"
            aria-valuemin="0"
            :aria-valuemax="meta"
        >
            <div
                class="barra-meta__barra"
                :class="{ 'barra-meta__barra--batida': batida }"
                :style="{ width: `${percentual}%` }"
            ></div>
        </div>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Rótulo com números e trilho de progresso */
.barra-meta {
    @apply flex w-full flex-col gap-1.5;
}
.barra-meta__texto {
    @apply flex items-center justify-between text-legenda text-texto-2;
}
.barra-meta__numeros {
    @apply text-texto tabular-nums;
}
.barra-meta__trilho {
    @apply h-2 w-full overflow-hidden rounded-full bg-superficie-3;
}
.barra-meta__barra {
    @apply h-full rounded-full bg-marca transition-[width] duration-500;
}
.barra-meta__barra--batida {
    @apply bg-sucesso;
}
/* #endregion */
</style>
