<script setup lang="ts">
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { NOTE_NAMES } from '../../../../compartilhado/teoria'

// #region Props: energias 0..1 por classe de altura e notas do alvo
const props = defineProps<{ croma: readonly number[] | null; alvo: readonly number[] }>()
const { rotulo } = usePreferencias()
const altura = (i: number) => `${Math.round((props.croma?.[i] ?? 0) * 100)}%`
// #endregion
</script>

<template>
    <div class="barra-croma" role="img" aria-label="Energia de cada nota captada pelo microfone">
        <div
            v-for="(nota, i) in NOTE_NAMES"
            :key="nota"
            class="barra-croma__coluna"
            :class="{ 'barra-croma__coluna--alvo': alvo.includes(i) }"
        >
            <div class="barra-croma__trilho">
                <div class="barra-croma__nivel" :style="{ height: altura(i) }" />
            </div>
            <span class="barra-croma__nota">{{ rotulo(nota) }}</span>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region 12 colunas tipo analisador de espectro */
.barra-croma {
    @apply grid w-full grid-cols-12 gap-1 sm:gap-2;
}
.barra-croma__coluna {
    @apply flex flex-col items-center gap-1;
}
.barra-croma__trilho {
    @apply relative flex h-28 w-full items-end overflow-hidden rounded-md border border-borda bg-superficie-2;
}
.barra-croma__nivel {
    @apply w-full rounded-t-sm bg-texto-3 transition-[height] duration-100;
}
/* Notas do acorde-alvo ganham a cor da marca */
.barra-croma__coluna--alvo .barra-croma__trilho {
    @apply border-marca/50;
}
.barra-croma__coluna--alvo .barra-croma__nivel {
    @apply bg-marca-clara shadow-marca;
}
.barra-croma__nota {
    @apply text-[0.5625rem] font-semibold tracking-tight sm:text-[0.625rem] text-texto-3 tabular-nums;
}
.barra-croma__coluna--alvo .barra-croma__nota {
    @apply text-marca-clara;
}
/* #endregion */
</style>
