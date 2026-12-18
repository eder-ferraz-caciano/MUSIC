<script setup lang="ts">
import { computed } from 'vue'
import type { DictChord, NoteRole } from '../modulos/dicionario/dados/acordes'
import { usePreferencias } from '../compartilhado/preferencias.estado'

const props = defineProps<{
    chord: DictChord
    playing?: boolean
    selected?: boolean
    size?: 'sm' | 'md'
}>()
const preferencias = usePreferencias()

// #region Geometria do diagrama (unidades do viewBox)
const FRETS = 4
const W = 112
const H = 172
const PAD_X = 12
const PAD_TOP = 34
const PAD_BOT = 14
const GRID_H = H - PAD_TOP - PAD_BOT
/** Folga lateral do viewBox: cabe o número da casa-base ("12fr") à esquerda da grade. */
const MARGEM = 16

// #endregion

// #region Conversão corda/casa -> coordenadas
// X de uma corda (1 = mi agudo, à direita; no modo canhoto, à esquerda — textos não espelham)
const stringX = (s: number) => PAD_X + ((preferencias.canhoto ? s - 1 : 6 - s) / 5) * (W - 2 * PAD_X)
// Y de um traste
const fretY = (f: number) => PAD_TOP + (f / FRETS) * GRID_H
// Y do centro de uma bolinha dentro da casa
const dotY = (f: number) => PAD_TOP + ((f - 0.5) / FRETS) * GRID_H

// Casa absoluta -> casa relativa à baseFret
const relFret = (abs: number) => abs - props.chord.baseFret + 1

// #endregion

// #region Notas do acorde
// Nome na notação preferida (C ou Dó)
const nome = computed(() => preferencias.rotulo(props.chord.name))

// Notas pressionadas (casa > 0)
const fingeredNotes = computed(() => props.chord.positions.filter((p) => p.fret > 0))
// Cordas soltas (casa 0)
const openStrings = computed(
    () => new Set<number>(props.chord.positions.filter((p) => p.fret === 0).map((p) => p.string)),
)

// Cor de cada função harmônica
const roleFill: Record<NoteRole, string> = {
    root: '#8b5cf6', // marca (violet-500)
    third: '#38bdf8', // sky-400
    fifth: '#71717a', // zinc-500
    seventh: '#fbbf24', // amber-400
    tension: '#f472b6', // pink-400
    ninth: '#a78bfa', // violet-400
}

// #endregion
</script>

<template>
    <!-- #region Cartão clicável do acorde -->
    <button
        type="button"
        class="diagrama-acorde"
        :class="{
            'diagrama-acorde--md': size === 'md',
            'diagrama-acorde--tocando': playing,
            'diagrama-acorde--selecionado': selected && !playing,
        }"
        :aria-label="`Acorde ${nome}`"
        :aria-pressed="selected"
    >
        <div class="diagrama-acorde__nome">{{ nome }}</div>

        <svg
            :viewBox="`${-MARGEM} 0 ${W + 2 * MARGEM} ${H}`"
            class="diagrama-acorde__svg"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
        >
            <!-- String numbers (1 = high E, 6 = low E) — sit just above the nut line -->
            <g>
                <text
                    v-for="s in 6"
                    :key="'num-' + s"
                    :x="stringX(s)"
                    :y="PAD_TOP - 3"
                    text-anchor="middle"
                    font-size="7"
                    font-weight="700"
                    fill="currentColor"
                    class="diagrama-acorde__numero-corda"
                >
                    {{ s }}
                </text>
            </g>

            <!-- Top markers (X for muted, O for open) -->
            <g>
                <template v-for="s in 6" :key="'top-' + s">
                    <text
                        v-if="chord.mutedStrings.includes(s)"
                        :x="stringX(s)"
                        :y="PAD_TOP - 14"
                        text-anchor="middle"
                        font-size="11"
                        font-weight="700"
                        fill="currentColor"
                        class="diagrama-acorde__abafada"
                    >
                        ×
                    </text>
                    <circle
                        v-else-if="openStrings.has(s)"
                        :cx="stringX(s)"
                        :cy="PAD_TOP - 17"
                        r="3.5"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.3"
                        class="diagrama-acorde__solta"
                    />
                </template>
            </g>

            <!-- Nut (thick if fret 1 shown) -->
            <line
                :x1="PAD_X - 0.5"
                :y1="PAD_TOP"
                :x2="W - PAD_X + 0.5"
                :y2="PAD_TOP"
                :stroke-width="chord.baseFret === 1 ? 3.5 : 1.2"
                stroke="currentColor"
                class="diagrama-acorde__capotraste"
            />

            <!-- Frets -->
            <line
                v-for="f in FRETS"
                :key="'fret-' + f"
                :x1="PAD_X"
                :y1="fretY(f)"
                :x2="W - PAD_X"
                :y2="fretY(f)"
                stroke-width="1"
                stroke="currentColor"
                class="diagrama-acorde__traste"
            />

            <!-- Strings -->
            <line
                v-for="s in 6"
                :key="'str-' + s"
                :x1="stringX(s)"
                :y1="PAD_TOP"
                :x2="stringX(s)"
                :y2="fretY(FRETS)"
                stroke-width="1"
                stroke="currentColor"
                class="diagrama-acorde__corda"
            />

            <!-- Barre indicator -->
            <rect
                v-if="chord.barre"
                :x="Math.min(stringX(chord.barre.fromString), stringX(chord.barre.toString)) - 7"
                :y="dotY(relFret(chord.barre.fret)) - 5.5"
                :width="Math.abs(stringX(chord.barre.toString) - stringX(chord.barre.fromString)) + 14"
                height="11"
                rx="5.5"
                :fill="roleFill[chord.barre.role ?? 'root']"
                opacity="0.85"
            />

            <!-- Fret number (baseFret > 1) -->
            <text
                v-if="chord.baseFret > 1"
                :x="PAD_X - 4"
                :y="PAD_TOP + 13"
                text-anchor="end"
                font-size="10"
                font-weight="700"
                fill="currentColor"
                class="diagrama-acorde__casa-base"
            >
                {{ chord.baseFret }}fr
            </text>

            <!-- Finger dots -->
            <g v-for="(p, i) in fingeredNotes" :key="'dot-' + i">
                <circle
                    :cx="stringX(p.string)"
                    :cy="dotY(relFret(p.fret))"
                    r="7.5"
                    :fill="roleFill[p.role]"
                    stroke="rgba(0,0,0,0.4)"
                    stroke-width="0.6"
                />
                <text
                    v-if="p.finger"
                    :x="stringX(p.string)"
                    :y="dotY(relFret(p.fret)) + 3.4"
                    text-anchor="middle"
                    font-size="9"
                    font-weight="800"
                    fill="white"
                >
                    {{ p.finger }}
                </text>
            </g>
        </svg>
    </button>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Cartão (estados: tocando > selecionado > normal) */
.diagrama-acorde {
    @apply transicao flex w-32 cursor-pointer flex-col items-center gap-1 rounded-cartao border border-borda bg-superficie-1 p-2 select-none hover:-translate-y-0.5 hover:border-borda-forte hover:bg-superficie-2 active:translate-y-0;
}
.diagrama-acorde--md {
    @apply w-40;
}
/* Selecionado: realce da marca */
.diagrama-acorde--selecionado,
.diagrama-acorde--selecionado:hover {
    @apply border-marca/70 bg-superficie-2 shadow-marca;
}
/* Tocando: holofote âmbar pulsante */
.diagrama-acorde--tocando,
.diagrama-acorde--tocando:hover {
    @apply -translate-y-0.5 animate-pulso border-destaque bg-superficie-2;
}
.diagrama-acorde__nome {
    @apply w-full truncate text-center text-sm leading-tight font-extrabold tracking-tight text-texto;
}
/* #endregion */

/* #region Cores do desenho (via currentColor) */
.diagrama-acorde__svg,
.diagrama-acorde__numero-corda,
.diagrama-acorde__solta {
    @apply text-texto-3;
}
.diagrama-acorde__svg {
    @apply w-full;
}
.diagrama-acorde__abafada,
.diagrama-acorde__corda {
    @apply text-texto-3/60;
}
.diagrama-acorde__capotraste {
    @apply text-texto-2;
}
.diagrama-acorde__traste {
    @apply text-borda-forte;
}
.diagrama-acorde__casa-base {
    @apply text-destaque;
}
/* #endregion */
</style>
