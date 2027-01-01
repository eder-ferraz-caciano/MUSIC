<script setup lang="ts">
import { computed, toRef, useId } from 'vue'
import type { DictChord } from '../modulos/dicionario/dados/acordes'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import { useAnimacaoDedos } from './animacaoDedos'
import { descreverDigitacao } from './digitacao'
import DiagramaAcordeDedos from './DiagramaAcordeDedos.vue'

const props = defineProps<{
    chord: DictChord
    playing?: boolean
    selected?: boolean
    size?: 'sm' | 'md'
    /** Anima os dedos entrando na ordem de dedilhado. */
    animarDedos?: boolean
    /** Mudar o valor reinicia a animação. */
    chave?: number | string
    /** Com `@click`, o diagrama é um botão; sem ele, só uma figura. */
    onClick?: (e: MouseEvent) => void
}>()
const preferencias = usePreferencias()

// #region Geometria do diagrama (unidades do viewBox)
/** Quatro casas; cinco nas formas abertas do alto do braço. */
const casas = computed(() => Math.max(4, ...props.chord.positions.map((p) => p.fret - props.chord.baseFret + 1)))
const W = 112
const H = 172
const PAD_X = 12
const PAD_TOP = 34
const PAD_BOT = 14
const GRID_H = H - PAD_TOP - PAD_BOT
/** Folga lateral do viewBox: cabe o número da casa-base ("12ª") à esquerda da grade. */
const MARGEM = 22

/** Fim do rótulo "3ª": antes da bolinha da 6ª corda (raio 8,5), para o ponto não cobrir o rótulo. */
const X_CASA_BASE = PAD_X - 11

// #endregion

// #region Conversão corda/casa -> coordenadas
// X de uma corda (1 = mi agudo, à direita; no modo canhoto, à esquerda — textos não espelham)
const stringX = (s: number) => PAD_X + ((preferencias.canhoto ? s - 1 : 6 - s) / 5) * (W - 2 * PAD_X)
// Y de um traste
const fretY = (f: number) => PAD_TOP + (f / casas.value) * GRID_H
// Y do centro de uma bolinha dentro da casa
const dotY = (f: number) => PAD_TOP + ((f - 0.5) / casas.value) * GRID_H

// Casa absoluta -> casa relativa à baseFret
const relFret = (abs: number) => abs - props.chord.baseFret + 1

// #endregion

// #region Nome e animação dos dedos
// Nome na notação preferida (C ou Dó)
const nome = computed(() => preferencias.rotulo(props.chord.name))
// Corda a corda, para quem usa leitor de tela
const digitacao = computed(() => descreverDigitacao(props.chord))
const idDigitacao = useId()

// Dedos entrando um a um (reinicia ao mudar `chave`)
const { passos, passo, iniciar } = useAnimacaoDedos(
    toRef(props, 'chord'),
    toRef(props, 'animarDedos'),
    toRef(props, 'chave'),
)
defineExpose({ reiniciarDedos: iniciar })
// #endregion
</script>

<template>
    <!-- #region Cartão do acorde: botão quando a tela dá uma ação a ele -->
    <component
        :is="onClick ? 'button' : 'div'"
        :type="onClick ? 'button' : undefined"
        :role="onClick ? undefined : 'img'"
        class="diagrama-acorde"
        :class="{
            'diagrama-acorde--clicavel': onClick,
            'diagrama-acorde--md': size === 'md',
            'diagrama-acorde--tocando': playing,
            'diagrama-acorde--selecionado': selected && !playing,
        }"
        :aria-label="onClick ? `Acorde ${nome}` : `Acorde ${nome}: ${digitacao}`"
        :aria-describedby="onClick ? idDigitacao : undefined"
        :aria-pressed="onClick ? selected : undefined"
        @click="onClick?.($event)"
    >
        <div class="diagrama-acorde__nome">{{ nome }}</div>
        <span v-if="onClick" :id="idDigitacao" class="sr-only">{{ digitacao }}</span>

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
                    font-size="8"
                    font-weight="700"
                    fill="currentColor"
                    class="diagrama-acorde__numero-corda"
                >
                    {{ s }}
                </text>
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
                v-for="f in casas"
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
                :y2="fretY(casas)"
                stroke-width="1"
                stroke="currentColor"
                class="diagrama-acorde__corda"
            />

            <!-- Fret number (baseFret > 1) -->
            <text
                v-if="chord.baseFret > 1"
                :x="X_CASA_BASE"
                :y="PAD_TOP + 13"
                text-anchor="end"
                font-size="10"
                font-weight="700"
                fill="currentColor"
                class="diagrama-acorde__casa-base"
            >
                {{ chord.baseFret }}ª
            </text>

            <DiagramaAcordeDedos
                :chord="chord"
                :corda-x="stringX"
                :casa-y="(f: number) => dotY(relFret(f))"
                :topo="PAD_TOP"
                :passos="passos"
                :passo="passo"
            />
        </svg>
    </component>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Cartão (estados: tocando > selecionado > normal) */
.diagrama-acorde {
    @apply transicao flex w-36 max-w-full flex-col items-center gap-1 rounded-cartao border border-borda bg-superficie-1 p-2 select-none;
}
.diagrama-acorde--clicavel {
    @apply cursor-pointer hover:-translate-y-0.5 hover:border-borda-forte hover:bg-superficie-2 active:translate-y-0;
}
.diagrama-acorde--md {
    @apply w-52;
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
.diagrama-acorde__numero-corda {
    @apply text-texto-3;
}
.diagrama-acorde__svg {
    @apply w-full;
}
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
