<script setup lang="ts">
import { computed } from 'vue'
import type { DictChord, NoteRole, Position } from '../modulos/dicionario/dados/acordes'
import { passoDaPosicao, type PassoDedo } from './DiagramaAcorde.dedos'

// #region Marcas do diagrama: pestana, bolinhas e cordas soltas/abafadas
const props = defineProps<{
    chord: DictChord
    /** X de uma corda (já considera canhoto). */
    cordaX: (s: number) => number
    /** Y do centro de uma casa absoluta. */
    casaY: (f: number) => number
    /** Y da pestana do topo (capotraste). */
    topo: number
    passos: PassoDedo[]
    /** Passos já visíveis; `null` = sem animação. */
    passo: number | null
}>()

const animando = computed(() => props.passo !== null)
const pressionadas = computed(() => props.chord.positions.filter((p) => p.fret > 0))
const soltas = computed(() => new Set<number>(props.chord.positions.filter((p) => p.fret === 0).map((p) => p.string)))

/** A posição já entrou? (sem animação, sempre) */
const visivel = (p: Position) => !animando.value || passoDaPosicao(props.passos, p) < (props.passo ?? 0)
const pestanaVisivel = computed(() => {
    const i = props.passos.findIndex((p) => p.pestana)
    return !animando.value || i < 0 || i < (props.passo ?? 0)
})
// Cordas soltas/abafadas só no fim
const marcasVisiveis = computed(() => !animando.value || (props.passo ?? 0) >= props.passos.length)

// Cor de cada função harmônica
// Cor de cada função harmônica (tons de terra do tema Roda; a tônica usa a cor da marca)
const roleFill: Record<NoteRole, string> = {
    root: 'var(--color-marca)',
    third: 'var(--color-rio-400)',
    fifth: 'var(--color-pedra-500)',
    seventh: 'var(--color-ocre-400)',
    tension: 'var(--color-ameixa-400)',
    ninth: 'var(--color-mata-400)',
}
// #endregion
</script>

<template>
    <!-- #region Cordas soltas (O) e abafadas (×) -->
    <g class="dedos__marcas" :class="{ 'dedos__marcas--oculto': !marcasVisiveis }">
        <template v-for="s in 6" :key="'top-' + s">
            <text
                v-if="chord.mutedStrings.includes(s)"
                :x="cordaX(s)"
                :y="topo - 14"
                text-anchor="middle"
                font-size="11"
                font-weight="700"
                fill="currentColor"
                class="dedos__abafada"
            >
                ×
            </text>
            <circle
                v-else-if="soltas.has(s)"
                :cx="cordaX(s)"
                :cy="topo - 17"
                r="3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.3"
                class="dedos__solta"
            />
        </template>
    </g>
    <!-- #endregion -->

    <!-- #region Pestana -->
    <rect
        v-if="chord.barre"
        :x="Math.min(cordaX(chord.barre.fromString), cordaX(chord.barre.toString)) - 7"
        :y="casaY(chord.barre.fret) - 5.5"
        :width="Math.abs(cordaX(chord.barre.toString) - cordaX(chord.barre.fromString)) + 14"
        height="11"
        rx="5.5"
        :fill="roleFill[chord.barre.role ?? 'root']"
        class="dedos__pestana"
        :class="{ 'dedos__pousando--oculto': !pestanaVisivel }"
    />
    <!-- #endregion -->

    <!-- #region Bolinhas (pousam uma a uma na animação) -->
    <g
        v-for="(p, i) in pressionadas"
        :key="'dot-' + i"
        class="dedos__pousando"
        :class="{ 'dedos__pousando--oculto': !visivel(p) }"
        :style="{ transformOrigin: `${cordaX(p.string)}px ${casaY(p.fret)}px` }"
    >
        <circle
            :cx="cordaX(p.string)"
            :cy="casaY(p.fret)"
            r="7.5"
            :fill="roleFill[p.role]"
            stroke="rgba(0,0,0,0.4)"
            stroke-width="0.6"
        />
        <text
            v-if="p.finger"
            :x="cordaX(p.string)"
            :y="casaY(p.fret) + 3.4"
            text-anchor="middle"
            font-size="9"
            font-weight="800"
            fill="white"
        >
            {{ p.finger }}
        </text>
    </g>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Marcas do topo */
.dedos__solta {
    @apply text-texto-3;
}
.dedos__abafada {
    @apply text-texto-3/60;
}
.dedos__marcas {
    @apply transition-opacity duration-300;
}
.dedos__marcas--oculto {
    @apply opacity-0;
}
/* #endregion */

/* #region Pouso dos dedos (escala + opacidade) */
.dedos__pestana {
    @apply opacity-85 transition-opacity duration-300;
}
.dedos__pousando {
    transition:
        scale 320ms cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 200ms ease-out;
}
.dedos__pousando--oculto {
    @apply scale-150 opacity-0;
}
/* Movimento reduzido: sem pouso, só estado final */
@media (prefers-reduced-motion: reduce) {
    .dedos__pousando,
    .dedos__marcas,
    .dedos__pestana {
        transition: none;
    }
}
/* #endregion */
</style>
