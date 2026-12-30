<script setup lang="ts">
import { computed, useId } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'
import { BPM_MAX, BPM_MIN, limitarBpm } from '../compartilhado/metronomo-calculo'
import Botao from './Botao.vue'

// #region Andamento: controle deslizante com passo fino; vale na hora, inclusive tocando
withDefaults(defineProps<{ rotulo?: string; unidade?: string }>(), { rotulo: 'Andamento', unidade: 'bpm' })
const modelo = defineModel<number>({ required: true })
const bpm = computed({ get: () => modelo.value, set: (b) => (modelo.value = limitarBpm(b)) })
const id = useId()
// #endregion
</script>

<template>
    <div class="controle-bpm">
        <label :for="id" class="controle-bpm__rotulo">{{ rotulo }}</label>
        <Botao tamanho="sm" :aria-label="`Diminuir 2 ${unidade}`" @click="bpm -= 2"><Minus /></Botao>
        <input
            :id="id"
            v-model.number="bpm"
            class="controle-bpm__faixa"
            type="range"
            :min="BPM_MIN"
            :max="BPM_MAX"
            :aria-valuetext="`${bpm} ${unidade}`"
        />
        <Botao tamanho="sm" :aria-label="`Aumentar 2 ${unidade}`" @click="bpm += 2"><Plus /></Botao>
        <span class="controle-bpm__valor">{{ bpm }} {{ unidade }}</span>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region A largura do próprio lugar decide: estreito, rótulo e valor dividem a primeira linha */
.controle-bpm {
    @apply grid grid-cols-[auto_minmax(0,1fr)_auto_2.75rem] items-center gap-x-3 gap-y-2 sm:grid-cols-[6rem_auto_minmax(0,20rem)_auto_auto] sm:justify-start;
}
.controle-bpm__rotulo {
    @apply text-legenda font-semibold text-texto-2 max-sm:col-span-2;
}
.controle-bpm__faixa {
    @apply h-10 w-full min-w-0 cursor-pointer accent-marca max-sm:col-span-2;
}
.controle-bpm__valor {
    @apply font-mono text-sm whitespace-nowrap text-destaque tabular-nums max-sm:col-span-2 max-sm:col-start-3 max-sm:row-start-1 max-sm:text-right;
}
/* Letra muito ampliada: rótulo e valor em linhas próprias */
@media (width < 19rem) {
    .controle-bpm__rotulo {
        @apply col-span-full;
    }
    .controle-bpm__valor {
        @apply col-span-full col-start-1 row-start-2 text-left whitespace-normal;
    }
}
/* #endregion */
</style>
