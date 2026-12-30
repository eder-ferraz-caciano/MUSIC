<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDown, ArrowUp, X } from 'lucide-vue-next'
import { DESENHO, LETRAS, type CelulaGrade } from './GradeRitmo.rotulos'

// #region Uma célula da batida: acento em cima, golpe no meio, contagem embaixo
const props = defineProps<{ celula: CelulaGrade; atual: boolean }>()
const desenho = computed(() => DESENHO[props.celula.golpe.acao])
const letras = computed(() => LETRAS[props.celula.golpe.acao])
const noTempo = computed(() => /^\d$/.test(props.celula.contagem))
// #endregion
</script>

<template>
    <div
        class="celula"
        :class="{
            'celula--atual': atual,
            'celula--vazia': desenho === 'vazio',
            'celula--acento': celula.golpe.acento,
        }"
    >
        <span class="celula__acento">{{ celula.golpe.acento ? '>' : '' }}</span>
        <span class="celula__golpe">
            <ArrowDown v-if="desenho === 'seta-baixo'" class="celula__seta" />
            <ArrowUp v-else-if="desenho === 'seta-cima'" class="celula__seta" />
            <X v-else-if="desenho === 'x-baixo' || desenho === 'x-cima'" class="celula__abafado" />
            <span v-else-if="letras" class="celula__letras">
                <span v-if="letras.dedos" class="celula__dedos">{{ letras.dedos }}</span>
                <span v-if="letras.polegar" class="celula__polegar">{{ letras.polegar }}</span>
            </span>
            <span v-else class="celula__passa" />
        </span>
        <span class="celula__curto">{{ celula.golpe.curto ? '•' : '' }}</span>
        <span class="celula__contagem" :class="{ 'celula__contagem--tempo': noTempo }">{{ celula.contagem }}</span>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Célula: altura fixa para a grade não pular entre ritmos */
.celula {
    @apply flex min-w-0 flex-1 flex-col items-center rounded-controle border border-transparent pt-0.5 pb-1 text-texto;
}
/* Cursor: a célula que soa agora acende em bronze */
.celula--atual {
    @apply border-destaque bg-destaque/20 text-destaque;
}
.celula--vazia:not(.celula--atual) {
    @apply text-texto-3;
}
.celula__acento {
    @apply h-4 text-sm leading-4 font-bold text-marca-clara;
}
.celula__golpe {
    @apply flex h-9 items-center justify-center;
}
.celula__seta {
    @apply h-6 w-6;
}
.celula--acento .celula__seta {
    @apply h-8 w-8;
    stroke-width: 2.75;
}
.celula__abafado {
    @apply h-5 w-5 opacity-80;
}
.celula--acento .celula__abafado {
    @apply h-7 w-7 opacity-100;
    stroke-width: 3;
}
.celula__passa {
    @apply h-0.5 w-2.5 rounded-full bg-current opacity-50;
}
.celula__curto {
    @apply h-2.5 text-xs leading-[0.625rem];
}
/* #endregion */

/* #region Letras da mão direita e contagem */
.celula__letras {
    @apply flex flex-col items-center font-mono leading-none font-bold;
}
.celula__dedos {
    @apply text-[0.8125rem] tracking-tight;
}
.celula__polegar {
    @apply text-lg leading-none;
}
/* Letra muito ampliada: o símbolo cabe na célula */
@media (width < 19rem) {
    .celula__dedos {
        font-size: min(0.8125rem, 4.5vw);
    }
    .celula__polegar {
        font-size: min(1.125rem, 6vw);
    }
}
.celula__contagem {
    @apply text-xs text-texto-3 tabular-nums;
}
.celula__contagem--tempo {
    @apply font-bold text-texto-2;
}
/* #endregion */
</style>
