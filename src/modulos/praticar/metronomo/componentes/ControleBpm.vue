<script setup lang="ts">
import { BPM_MAX, BPM_MIN, limitarBpm, nomeAndamento } from '../../../../compartilhado/metronomo-calculo'

// BPM grande, slider e ajustes de ±1/±5
const bpm = defineModel<number>({ required: true })
const ajustar = (d: number) => (bpm.value = limitarBpm(bpm.value + d))
const AJUSTES = [-5, -1, 1, 5]
</script>

<template>
    <div class="bpm">
        <p class="bpm__valor">{{ bpm }}<span class="bpm__unidade">BPM</span></p>
        <p class="bpm__andamento">{{ nomeAndamento(bpm) }}</p>
        <input
            v-model.number="bpm"
            class="bpm__slider"
            type="range"
            :min="BPM_MIN"
            :max="BPM_MAX"
            aria-label="Andamento em BPM"
        />
        <div class="bpm__ajustes">
            <button v-for="d in AJUSTES" :key="d" type="button" class="bpm__ajuste" @click="ajustar(d)">
                {{ d > 0 ? `+${d}` : `−${-d}` }}
            </button>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Controle de BPM */
.bpm {
    @apply flex w-full max-w-md flex-col items-center gap-3;
}
.bpm__valor {
    @apply text-[4.5rem] leading-none font-extrabold text-texto tabular-nums;
}
.bpm__unidade {
    @apply ml-2 text-legenda font-semibold text-texto-3;
}
.bpm__andamento {
    @apply text-subtitulo text-marca-clara;
}
.bpm__slider {
    @apply h-10 w-full cursor-pointer accent-marca;
}
.bpm__ajustes {
    @apply grid w-full grid-cols-4 gap-2;
}
/* Botão compacto de ajuste fino */
.bpm__ajuste {
    @apply transicao h-10 cursor-pointer rounded-controle border border-borda bg-superficie-2 font-semibold text-texto-2 tabular-nums hover:border-borda-forte hover:text-texto;
}
/* #endregion */
</style>
