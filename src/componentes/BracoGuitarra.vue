<script setup lang="ts">
import { computed } from 'vue'
import { audio } from '../compartilhado/audio'
import { noteNameAt, STRING_NUMBERS, type FretPosition, type StringNumber } from '../compartilhado/teoria'
import { estiloMatiz } from '../compartilhado/tema/matizes'
import type { NotaBraco } from './BracoGuitarra.tipos'

// #region Propriedades

const props = withDefaults(
    defineProps<{
        strings?: readonly StringNumber[]
        frets?: number
        activeNotes?: readonly NotaBraco[]
        playingNote?: FretPosition | null
        showAllNotes?: boolean
        interactiveNotes?: boolean
    }>(),
    { strings: () => STRING_NUMBERS, frets: 22, activeNotes: () => [], playingNote: null },
)

// #endregion

// #region Geometria do braço

/** Casas com marcação simples e dupla (padrão de guitarra). */
const MARCA_SIMPLES = [3, 5, 7, 9, 15, 17, 19, 21]
const MARCA_DUPLA = [12, 24]

const casas = computed(() => Array.from({ length: props.frets }, (_, i) => i + 1))

/** Largura mínima: 60px por casa, nunca menos que 800px. */
const larguraMinima = computed(() => `${Math.max(800, props.frets * 60)}px`)

/** Cordas graves mais grossas e opacas. */
const estiloCorda = (s: number) => ({ opacity: 0.7 + s * 0.05, height: `${1 + s * 0.2}px` })

// #endregion

// #region Consulta de notas

const notaEm = (s: number, f: number) => props.activeNotes.find((n) => n.string === s && n.fret === f)

const tocando = (s: number, f: number) => props.playingNote?.string === s && props.playingNote?.fret === f

/** Rótulo exibido: o da nota ativa ou o nome calculado (com showAllNotes). */
const rotulo = (s: number, f: number) => notaEm(s, f)?.label ?? (props.showAllNotes ? noteNameAt(s, f) : '')

/** Estilo (matiz) da nota ativa; sem nota ativa usa o acento roxo padrão. */
const estiloNota = (s: number, f: number) => estiloMatiz(notaEm(s, f)?.matiz ?? 'purple')

/** Classes de estado da nota: ênfase e animação de "tocando". */
const classesNota = (s: number, f: number) => [
    `nota--${notaEm(s, f)?.enfase ?? 'normal'}`,
    { 'nota--tocando': tocando(s, f) },
]

/** Descrição acessível da posição. */
const descricao = (s: number, f: number) => `${noteNameAt(s, f)} — corda ${s}, ${f === 0 ? 'corda solta' : `casa ${f}`}`

// #endregion

// #region Interação: tocar a nota clicada

const tocarCasa = async (s: number, f: number) => {
    if (!props.interactiveNotes) return
    await audio.init()
    audio.playNote(audio.getFretNote(s, f))
}

// #endregion
</script>

<template>
    <div class="braco" role="group" aria-label="Braço da guitarra">
        <div class="braco__madeira" :style="{ minWidth: larguraMinima }">
            <!-- #region Trastes, marcações e numeração -->
            <div class="braco__trastes" aria-hidden="true">
                <div v-for="f in casas" :key="f" class="braco__casa">
                    <div v-if="MARCA_SIMPLES.includes(f)" class="braco__marca braco__marca--centro"></div>
                    <template v-if="MARCA_DUPLA.includes(f)">
                        <div class="braco__marca braco__marca--alto"></div>
                        <div class="braco__marca braco__marca--baixo"></div>
                    </template>
                    <div class="braco__numero">{{ f }}</div>
                </div>
            </div>
            <!-- #endregion -->

            <!-- #region Cordas e notas -->
            <div v-for="s in strings" :key="s" class="corda">
                <div class="corda__linha" :style="estiloCorda(s)"></div>

                <div class="corda__casas">
                    <component
                        :is="interactiveNotes ? 'button' : 'div'"
                        v-for="f in casas"
                        :key="f"
                        :type="interactiveNotes ? 'button' : undefined"
                        class="corda__casa"
                        :class="{ 'corda__casa--interativa': interactiveNotes }"
                        :aria-label="interactiveNotes ? descricao(s, f) : undefined"
                        @click="tocarCasa(s, f)"
                    >
                        <span v-if="showAllNotes && !notaEm(s, f)" class="nota-fantasma">{{ rotulo(s, f) }}</span>

                        <span
                            v-if="notaEm(s, f)"
                            class="nota"
                            :class="classesNota(s, f)"
                            :style="estiloNota(s, f)"
                            :aria-label="interactiveNotes ? undefined : descricao(s, f)"
                        >
                            <span class="nota__casa">{{ f }}</span>
                            {{ rotulo(s, f) }}
                        </span>
                    </component>
                </div>

                <!-- Corda solta (casa 0): fica fora da faixa de trastes -->
                <component
                    :is="interactiveNotes && (notaEm(s, 0) || showAllNotes) ? 'button' : 'div'"
                    class="corda-solta"
                    :class="[
                        notaEm(s, 0)
                            ? ['nota', ...classesNota(s, 0)]
                            : showAllNotes
                              ? 'corda-solta--rotulo'
                              : 'corda-solta--oculta',
                        { 'corda-solta--interativa': interactiveNotes && (notaEm(s, 0) || showAllNotes) },
                    ]"
                    :style="notaEm(s, 0) ? estiloNota(s, 0) : undefined"
                    :aria-label="notaEm(s, 0) || showAllNotes ? descricao(s, 0) : undefined"
                    @click.stop="tocarCasa(s, 0)"
                >
                    {{ rotulo(s, 0) }}
                </component>
            </div>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Moldura e madeira do braço */
/* Área rolável que contém o braço */
.braco {
    @apply scrollbar-fina relative w-full overflow-x-auto overflow-y-hidden rounded-cartao px-10 pt-8 pb-10;
}

/* Madeira com pestana clara à esquerda */
.braco__madeira {
    @apply relative my-2 flex h-56 flex-col justify-between rounded-r-lg border-l-[10px] border-stone-200 py-2 shadow-[inset_0_6px_14px_rgba(0,0,0,0.6),0_12px_32px_-12px_rgba(0,0,0,0.8)];
    /* Escala de jacarandá: madeira escura com veio sutil */
    background: linear-gradient(180deg, #2b1d15 0%, #3a271b 50%, #2b1d15 100%);
}
/* #endregion */

/* #region Trastes e marcações */
.braco__trastes {
    @apply absolute inset-0 flex;
}

.braco__casa {
    @apply relative flex-1 border-r-[3px] border-stone-400/80 shadow-[1px_0_0_rgba(255,255,255,0.25)];
}

/* Bolinha de marcação (3, 5, 7… e dupla na 12) */
.braco__marca {
    @apply absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stone-100/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)];
}
.braco__marca--centro {
    @apply top-1/2;
}
.braco__marca--alto {
    @apply top-[25%];
}
.braco__marca--baixo {
    @apply bottom-[25%];
}

/* Número da casa abaixo do braço */
.braco__numero {
    @apply absolute -bottom-6 left-1/2 -translate-x-1/2 text-legenda font-semibold text-texto-3 tabular-nums;
}
/* #endregion */

/* #region Cordas */
.corda {
    @apply relative z-10 flex h-[34px] w-full items-center;
}

.corda__linha {
    @apply absolute h-[2px] w-full bg-gradient-to-r from-stone-200 via-stone-300 to-stone-400 shadow-[0_2px_4px_rgba(0,0,0,0.8)];
}

.corda__casas {
    @apply absolute inset-0 flex;
}

/* Célula clicável de uma casa */
.corda__casa {
    @apply relative flex flex-1 cursor-pointer items-center justify-center transition-colors;
}
.corda__casa--interativa:hover {
    @apply bg-white/10;
}
/* #endregion */

/* #region Notas */
/* Nome da nota em segundo plano (modo "todas as notas") */
.nota-fantasma {
    @apply pointer-events-none absolute z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black/30 text-[10px] font-bold text-white/50;
}

/* Marcador de nota ativa; a cor vem do matiz (--matiz-*) */
.nota {
    @apply pointer-events-none absolute z-20 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg ring-2 ring-white/50 transition-all duration-300;
    background-color: var(--matiz-500);
}

/* Raiz: sombra no próprio matiz */
.nota--raiz {
    box-shadow: 0 10px 15px -3px color-mix(in oklab, var(--matiz-500) 40%, transparent);
}

/* Nota especial (sétima, blue note…): tom claro, texto escuro, anel do matiz */
.nota--especial {
    @apply font-bold text-black;
    background-color: var(--matiz-400);
    --tw-ring-color: var(--matiz-300);
}

/* Nota tocando agora: amplia e brilha */
.nota--tocando {
    @apply z-40 scale-150 shadow-destaque ring-4 ring-destaque;
}

/* Número da casa sobre a nota */
.nota__casa {
    @apply pointer-events-none absolute -top-2.5 rounded-sm bg-fundo/90 px-1 text-[0.625rem] leading-none font-bold text-destaque ring-1 ring-destaque/40;
}
/* #endregion */

/* #region Corda solta (casa 0) */
.corda-solta {
    @apply absolute -left-8 z-20 flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300;
}
.corda-solta.nota {
    @apply pointer-events-auto;
}
.corda-solta--rotulo {
    @apply bg-superficie-3 text-texto-2;
}
.corda-solta--oculta {
    @apply pointer-events-none opacity-0;
}
.corda-solta--interativa {
    @apply cursor-pointer hover:brightness-125;
}
.corda-solta:not(.corda-solta--interativa) {
    @apply pointer-events-none;
}
/* #endregion */
</style>
