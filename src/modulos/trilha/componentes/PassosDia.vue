<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import type { PassoTrilha } from '../trilha.dados'

// #region Stepper: passos do dia (concluído / atual), clicável para revisar
defineProps<{ passos: readonly PassoTrilha[]; atual: number; feitos: readonly boolean[] }>()
const emit = defineEmits<{ ir: [indice: number] }>()
// #endregion
</script>

<template>
    <ol class="passos-dia" aria-label="Passos do dia">
        <li v-for="(p, i) in passos" :key="i" class="passos-dia__item">
            <button
                type="button"
                class="passos-dia__botao"
                :class="{ 'passos-dia__botao--atual': i === atual, 'passos-dia__botao--feito': feitos[i] }"
                :aria-current="i === atual ? 'step' : undefined"
                :aria-label="`Passo ${i + 1}: ${p.titulo}${feitos[i] ? ' (concluído)' : ''}`"
                @click="emit('ir', i)"
            >
                <Check v-if="feitos[i]" class="passos-dia__check" aria-hidden="true" />
                <span v-else>{{ i + 1 }}</span>
            </button>
        </li>
    </ol>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Bolinhas numeradas */
.passos-dia {
    @apply flex flex-wrap items-center gap-2;
}
.passos-dia__item {
    @apply flex;
}
.passos-dia__botao {
    @apply transicao flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-borda bg-superficie-2 text-legenda font-bold text-texto-2 hover:border-borda-forte;
}
.passos-dia__botao--feito {
    @apply border-sucesso/50 text-sucesso;
}
.passos-dia__botao--atual {
    @apply border-marca bg-marca/20 text-texto;
}
.passos-dia__check {
    @apply h-4 w-4;
}
/* #endregion */
</style>
