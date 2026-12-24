<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowDown, ArrowUp } from 'lucide-vue-next'
import { golpeNoInstante, type PadraoBatida } from '../compartilhado/batidas'
import { contagemDaBatida, descricaoDaBatida } from './BatidaAnimada.rotulos'

// #region API: padrão, andamento e golpe atual (externo ou calculado aqui)
const props = defineProps<{
    padrao: PadraoBatida
    bpm: number
    tocando: boolean
    /**
     * Golpe vindo do metrônomo (recomendado: `useGolpeDoMetronomo()` de compartilhado/metronomo,
     * no mesmo relógio do clique). Ausente: o componente cronometra sozinho (pode adiantar ~0,1 s).
     */
    golpeAtual?: number
}>()

const contagem = computed(() => contagemDaBatida(props.padrao))
const descricao = computed(() => descricaoDaBatida(props.padrao))
/** Duração de uma colcheia (o tempo que a mão leva para descer ou subir). */
const duracaoGolpe = computed(() => `${30 / Math.max(props.bpm, 1)}s`)
// #endregion

// #region Relógio interno (requestAnimationFrame) quando não há golpeAtual
const golpeInterno = ref(0)
let quadro = 0
let inicio = 0

const parar = () => cancelAnimationFrame(quadro)
const passo = (agora: number) => {
    golpeInterno.value = golpeNoInstante(props.padrao, props.bpm, (agora - inicio) / 1000)
    quadro = requestAnimationFrame(passo)
}
watch(
    () => [props.tocando, props.golpeAtual === undefined, props.bpm, props.padrao] as const,
    ([tocando, interno]) => {
        parar()
        golpeInterno.value = 0
        if (!tocando || !interno) return
        inicio = performance.now()
        quadro = requestAnimationFrame(passo)
    },
    { immediate: true },
)
onBeforeUnmount(parar)

/** Golpe em destaque; parado e sem golpe externo, nenhum. */
const atual = computed(() => props.golpeAtual ?? (props.tocando ? golpeInterno.value : -1))
// #endregion
</script>

<template>
    <!-- #region Fileira de golpes com a contagem embaixo -->
    <div
        class="batida"
        role="img"
        :aria-label="descricao"
        :style="{ '--colunas': padrao.golpes.length, '--duracao-golpe': duracaoGolpe }"
    >
        <div
            v-for="(g, i) in padrao.golpes"
            :key="i"
            class="golpe"
            :class="{ 'golpe--atual': i === atual, 'golpe--tempo': i % 2 === 0 }"
            aria-hidden="true"
        >
            <!-- Palheta: desce ou sobe no tempo do golpe (na pausa, passa sem tocar) -->
            <span
                v-if="i === atual"
                :key="'palheta-' + i + '-' + atual"
                class="golpe__palheta"
                :class="i % 2 === 0 ? 'golpe__palheta--desce' : 'golpe__palheta--sobe'"
            />
            <ArrowDown v-if="g === 'baixo'" class="golpe__seta" />
            <ArrowUp v-else-if="g === 'cima'" class="golpe__seta" />
            <span v-else class="golpe__pausa" />
            <span class="golpe__contagem">{{ contagem[i] }}</span>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Fileira (cabe 8 golpes em 375px) */
.batida {
    @apply grid w-full max-w-md gap-1;
    grid-template-columns: repeat(var(--colunas), minmax(0, 1fr));
}
.golpe {
    @apply transicao relative flex flex-col items-center gap-1 overflow-hidden rounded-controle border border-transparent py-2 text-texto-3;
}
.golpe--tempo {
    @apply text-texto-2;
}
/* Golpe atual: destaque âmbar com leve pulso */
.golpe--atual {
    @apply animate-pulso border-destaque/70 bg-destaque/10 text-destaque;
}
.golpe__seta {
    @apply relative h-6 w-6 sm:h-7 sm:w-7;
}
.golpe__pausa {
    @apply my-[11px] h-0.5 w-3 rounded-full bg-current opacity-50 sm:my-[13px];
}
.golpe__contagem {
    @apply text-legenda font-bold tabular-nums;
}
/* #endregion */

/* #region Palheta (mão direita) */
.golpe__palheta {
    @apply absolute top-1 left-1/2 h-2.5 w-3.5 -translate-x-1/2 rounded-b-full bg-destaque/40;
    animation: var(--duracao-golpe) linear both;
}
.golpe__palheta--desce {
    animation-name: palheta-desce;
}
.golpe__palheta--sobe {
    animation-name: palheta-sobe;
}
@keyframes palheta-desce {
    from {
        top: 0;
    }
    to {
        top: calc(100% - 1.75rem);
    }
}
@keyframes palheta-sobe {
    from {
        top: calc(100% - 1.75rem);
    }
    to {
        top: 0;
    }
}
/* Movimento reduzido: sem mão nem pulso, só o destaque */
@media (prefers-reduced-motion: reduce) {
    .golpe__palheta {
        @apply hidden;
    }
    .golpe--atual {
        animation: none;
    }
}
/* #endregion */
</style>
