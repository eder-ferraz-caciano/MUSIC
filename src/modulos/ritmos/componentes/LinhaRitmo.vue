<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { previaDoRitmo } from '../../../componentes/GradeRitmo.rotulos'
import { TECNICAS_RITMO, type Ritmo } from '../../../compartilhado/ritmos'

// #region Linha do índice de ritmos
const props = defineProps<{ ritmo: Ritmo; numero: number }>()
const numero = computed(() => String(props.numero).padStart(2, '0'))
// #endregion
</script>

<template>
    <li class="linha-ritmo">
        <RouterLink :to="`/ritmos/${ritmo.id}`" class="linha-ritmo__link">
            <span class="linha-ritmo__numero">{{ numero }}</span>
            <span class="linha-ritmo__corpo">
                <span class="linha-ritmo__nome">{{ ritmo.nome }}</span>
                <span class="linha-ritmo__resumo">{{ ritmo.resumo }}</span>
                <span class="linha-ritmo__meta">
                    {{ ritmo.compasso }} · {{ TECNICAS_RITMO[ritmo.tecnica] }} · {{ ritmo.bpm }}
                    {{ ritmo.compasso === '6/8' ? 'colcheias/min' : 'bpm' }}
                </span>
            </span>
            <span class="linha-ritmo__previa" aria-hidden="true">{{ previaDoRitmo(ritmo) }}</span>
            <span class="linha-ritmo__abrir" aria-hidden="true"><ChevronRight /></span>
        </RouterLink>
    </li>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Linha: número, nome, prévia da batida e seta */
.linha-ritmo {
    @apply border-b border-borda;
}
.linha-ritmo__link {
    @apply transicao grid grid-cols-[min(2.5rem,11vw)_minmax(0,1fr)_auto] items-center gap-x-[min(1rem,4vw)] gap-y-2 py-4 hover:bg-superficie-1 sm:px-2 lg:grid-cols-[3.5rem_1fr_auto_auto];
}
.linha-ritmo__numero {
    @apply font-mono text-xl text-texto-3 sm:text-2xl;
}
.linha-ritmo__link:hover .linha-ritmo__numero {
    @apply text-marca;
}
.linha-ritmo__corpo {
    @apply flex min-w-0 flex-col gap-1;
}
.linha-ritmo__nome {
    @apply font-display text-xl leading-tight wrap-anywhere font-black tracking-tight text-texto sm:text-2xl;
}
.linha-ritmo__resumo {
    @apply text-legenda text-texto-2;
}
.linha-ritmo__meta {
    @apply text-legenda text-texto-3;
}
.linha-ritmo__previa {
    @apply col-start-2 row-start-2 font-mono text-sm text-destaque lg:col-start-3 lg:row-start-1;
}
.linha-ritmo__abrir {
    @apply transicao col-start-3 row-start-1 flex size-[min(2.75rem,15vw)] items-center justify-center rounded-full border border-borda-forte text-texto-2 lg:col-start-4;
}
.linha-ritmo__link:hover .linha-ritmo__abrir {
    @apply border-marca bg-marca text-tinta;
}
.linha-ritmo__abrir :deep(svg) {
    @apply h-4 w-4;
}
/* #endregion */
</style>
