<script setup lang="ts">
import { computed } from 'vue'
import type { DictChord } from '../modulos/dicionario/dados/acordes'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import { ALTURA, LARGURA, desenharMao, type DedoNaMao } from './MaoNoBraco.geometria'

// #region Ilustração autoral: a mão esquerda montando o acorde, na orientação do diagrama
const props = defineProps<{ chord: DictChord }>()
const preferencias = usePreferencias()
const mao = computed(() => desenharMao(props.chord, preferencias.canhoto))
const NOMES = ['', 'indicador', 'médio', 'anelar', 'mínimo']
const descricao = computed(() => {
    const tocam = mao.value.dedos.filter((d) => d.toca)
    return (
        `Mão no ${preferencias.rotulo(props.chord.name)}: ` +
        (tocam.length ? tocam.map((d) => `${NOMES[d.dedo]} (${d.dedo})`).join(', ') : 'nenhum dedo apertando') +
        '. Os outros dedos ficam dobrados, sem encostar; o polegar fica atrás do braço.'
    )
})
// Três falanges: cada trecho um pouco mais fino que o anterior
const falanges = (d: DedoNaMao) => [
    { de: d.base, ate: d.junta1, largura: 15 },
    { de: d.junta1, ate: d.junta2, largura: 13 },
    { de: d.junta2, ate: d.ponta, largura: 11 },
]
/** Falange em arco: curva quadrática que estufa para fora (o dedo dobra, não é reto). */
function arcoFalange(a: { x: number; y: number }, b: { x: number; y: number }, toca: boolean) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const n = Math.hypot(dx, dy) || 1
    const lado = (preferencias.canhoto ? 1 : -1) * (toca ? 5 : 3)
    const cx = (a.x + b.x) / 2 + (-dy / n) * lado
    const cy = (a.y + b.y) / 2 + (dx / n) * lado
    return `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`
}
/** Dobra da pele numa junta: traço curto atravessando o dedo. */
function dobra(a: { x: number; y: number }, b: { x: number; y: number }, meia: number) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const n = Math.hypot(dx, dy) || 1
    const px = (-dy / n) * meia
    const py = (dx / n) * meia
    return { x1: b.x - px, y1: b.y - py, x2: b.x + px, y2: b.y + py }
}
const yTopo = computed(() => mao.value.trastesY[0]!)
const yFim = computed(() => mao.value.trastesY[mao.value.trastesY.length - 1]!)
const xBraco = computed(() => {
    const xs = [...mao.value.cordasX, mao.value.bordaBraco]
    return { de: Math.min(...xs) - 12, ate: Math.max(...xs) }
})
// #endregion
</script>

<template>
    <svg class="mao" :viewBox="`0 0 ${LARGURA} ${ALTURA}`" role="img" :aria-label="descricao">
        <!-- #region Atrás do braço: a ligação entre palma e polegar -->
        <path
            class="mao__costas"
            :d="`M${mao.polegar.x},${mao.polegar.y - 16} L${mao.palma.x + mao.palma.largura / 2},${mao.palma.y + 10} L${mao.palma.x + mao.palma.largura / 2},${mao.palma.y + mao.palma.altura - 10} L${mao.polegar.x},${mao.polegar.y + 18} Z`"
        />
        <!-- #endregion -->

        <!-- #region Braço: madeira, pestana, trastes e cordas -->
        <rect class="mao__braco" :x="xBraco.de" :y="yTopo" :width="xBraco.ate - xBraco.de" :height="yFim - yTopo" />
        <line
            v-for="(y, i) in mao.trastesY"
            :key="'t' + y"
            :class="i === 0 && mao.casaInicial === 1 ? 'mao__pestana' : 'mao__traste'"
            :x1="xBraco.de"
            :x2="xBraco.ate"
            :y1="y"
            :y2="y"
        />
        <!-- Número da casa do lado oposto à palma (no canhoto, a palma fica à esquerda) -->
        <text
            v-if="mao.casaInicial > 1"
            class="mao__casa"
            :x="preferencias.canhoto ? xBraco.ate + 6 : xBraco.de - 4"
            :y="yTopo + 30"
            :text-anchor="preferencias.canhoto ? 'start' : 'end'"
        >
            {{ mao.casaInicial }}ª
        </text>
        <line
            v-for="(x, i) in mao.cordasX"
            :key="'c' + x"
            class="mao__corda"
            :x1="x"
            :x2="x"
            :y1="yTopo"
            :y2="yFim"
            :stroke-width="2.4 - i * 0.32"
        />
        <!-- Ponta do polegar aparecendo atrás da 6ª corda -->
        <ellipse class="mao__pele" :cx="mao.polegar.x" :cy="mao.polegar.y" rx="9" ry="16" />
        <!-- #endregion -->

        <!-- #region Palma, dedos dobrados e dedos que apertam (três falanges cada) -->
        <rect
            class="mao__pele"
            :x="mao.palma.x"
            :y="mao.palma.y"
            :width="mao.palma.largura"
            :height="mao.palma.altura"
            rx="26"
        />
        <g v-for="d in mao.dedos" :key="'d' + d.dedo" :class="d.toca ? 'mao__dedo' : 'mao__dedo mao__dedo--dobrado'">
            <!-- Contorno por baixo e pele por cima: cada falange é um arco -->
            <path
                v-for="(f, i) in falanges(d)"
                :key="'c' + i"
                class="mao__contorno"
                :d="arcoFalange(f.de, f.ate, d.toca)"
                :stroke-width="(d.toca ? f.largura : f.largura + 2) + 2.5"
            />
            <path
                v-for="(f, i) in falanges(d)"
                :key="i"
                class="mao__falange"
                :d="arcoFalange(f.de, f.ate, d.toca)"
                :stroke-width="d.toca ? f.largura : f.largura + 2"
            />
            <!-- Dobras nas duas juntas: deixam as falanges visíveis -->
            <line class="mao__junta" v-bind="dobra(d.base, d.junta1, d.toca ? 6 : 7)" />
            <line class="mao__junta" v-bind="dobra(d.junta1, d.junta2, d.toca ? 5 : 6)" />
            <!-- Ponta arredondada (polpa do dedo) apoiada na corda -->
            <circle class="mao__polpa" :cx="d.ponta.x" :cy="d.ponta.y" :r="d.toca ? 6.5 : 7" />
            <template v-if="d.toca">
                <circle class="mao__ponta" :cx="d.ponta.x" :cy="d.ponta.y" r="8.5" />
                <text class="mao__numero" :x="d.ponta.x" :y="d.ponta.y + 3.8" text-anchor="middle">{{ d.dedo }}</text>
            </template>
        </g>
        <!-- #endregion -->
    </svg>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Traço quente: madeira escura, pele em ocre com sombra nas juntas, pontas na cor da marca */
.mao {
    @apply w-full min-w-[180px];
}
.mao__costas {
    fill: var(--color-ocre-400);
    opacity: 0.35;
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
    stroke-width: 6;
}
.mao__casa {
    @apply font-mono text-[11px];
    fill: var(--color-texto-3);
}
.mao__corda {
    stroke: var(--color-ocre-300);
}
.mao__pele {
    fill: var(--color-ocre-400);
}
.mao__falange {
    stroke: var(--color-ocre-400);
    stroke-linecap: round;
    fill: none;
}
.mao__contorno {
    stroke: var(--color-barro-600, rgba(0, 0, 0, 0.5));
    stroke-linecap: round;
    fill: none;
}
.mao__dedo--dobrado .mao__falange {
    stroke: var(--color-ocre-500, var(--color-ocre-400));
}
.mao__junta {
    stroke: var(--color-barro-600, rgba(0, 0, 0, 0.45));
    stroke-width: 1.6;
    stroke-linecap: round;
    opacity: 0.7;
}
.mao__polpa {
    fill: var(--color-ocre-300);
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
