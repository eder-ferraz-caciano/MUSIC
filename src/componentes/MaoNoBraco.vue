<script setup lang="ts">
import { computed } from 'vue'
import type { DictChord } from '../modulos/dicionario/dados/acordes'
import { ALTURA, LARGURA, desenharMao } from './MaoNoBraco.geometria'

// #region Ilustração autoral: a mão esquerda montando o acorde, vista de quem toca
const props = defineProps<{ chord: DictChord }>()
const mao = computed(() => desenharMao(props.chord))
const NOMES = ['', 'indicador', 'médio', 'anelar', 'mínimo']
const descricao = computed(
    () =>
        `Mão esquerda no ${props.chord.name}: ` +
        mao.value.dedos.map((d) => `${NOMES[d.dedo]} (${d.dedo})`).join(', ') +
        '. O polegar fica atrás do braço.',
)
// #endregion
</script>

<template>
    <svg class="mao" :viewBox="`0 0 ${LARGURA} ${ALTURA}`" role="img" :aria-label="descricao">
        <!-- #region Braço: madeira, trastes e cordas -->
        <rect
            class="mao__braco"
            x="18"
            :y="mao.cordasY[0]! - 12"
            :width="LARGURA - 24"
            :height="mao.cordasY[5]! - mao.cordasY[0]! + 24"
            rx="4"
        />
        <line
            v-for="(x, i) in mao.trastesX"
            :key="'t' + x"
            :class="i === 0 && mao.casaInicial === 1 ? 'mao__pestana' : 'mao__traste'"
            :x1="x"
            :x2="x"
            :y1="mao.cordasY[0]! - 12"
            :y2="mao.cordasY[5]! + 12"
        />
        <text v-if="mao.casaInicial > 1" class="mao__casa" x="24" :y="mao.cordasY[5]! + 26">
            casa {{ mao.casaInicial }}
        </text>
        <!-- Polegar atrás do braço: só a ponta aparece em cima -->
        <ellipse class="mao__polegar" :cx="mao.polegar.x" :cy="mao.polegar.y" rx="14" ry="6" />
        <line
            v-for="(y, i) in mao.cordasY"
            :key="'c' + y"
            class="mao__corda"
            x1="18"
            :x2="LARGURA - 6"
            :y1="y"
            :y2="y"
            :stroke-width="2.2 - i * 0.3"
        />
        <!-- #endregion -->

        <!-- #region Palma e dedos arqueados até a ponta -->
        <ellipse class="mao__palma" :cx="mao.palma.x" :cy="mao.palma.y" rx="40" ry="18" />
        <path
            v-for="d in mao.dedos"
            :key="'d' + d.dedo"
            class="mao__dedo"
            :d="`M${d.base.x},${d.base.y} Q${d.curva.x},${d.curva.y} ${d.ponta.x},${d.ponta.y}`"
        />
        <g v-for="d in mao.dedos" :key="'p' + d.dedo">
            <circle class="mao__ponta" :cx="d.ponta.x" :cy="d.ponta.y" r="8" />
            <text class="mao__numero" :x="d.ponta.x" :y="d.ponta.y + 3.5" text-anchor="middle">{{ d.dedo }}</text>
        </g>
        <!-- #endregion -->
    </svg>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Traço simples e quente: madeira escura, pele em ocre, pontas na cor da marca */
.mao {
    @apply w-full;
}
.mao__braco {
    fill: var(--color-superficie-2);
}
.mao__traste {
    stroke: var(--color-pedra-400);
    stroke-width: 2;
}
.mao__pestana {
    stroke: var(--color-texto);
    stroke-width: 5;
}
.mao__casa {
    @apply font-mono text-[10px];
    fill: var(--color-texto-3);
}
.mao__corda {
    stroke: var(--color-ocre-300);
}
.mao__palma,
.mao__polegar {
    fill: var(--color-ocre-400);
    opacity: 0.9;
}
.mao__dedo {
    fill: none;
    stroke: var(--color-ocre-400);
    stroke-width: 13;
    stroke-linecap: round;
}
.mao__ponta {
    fill: var(--color-marca);
    stroke: var(--color-fundo);
    stroke-width: 1.5;
}
.mao__numero {
    @apply text-[11px] font-extrabold;
    fill: var(--color-papel);
}
/* #endregion */
</style>
