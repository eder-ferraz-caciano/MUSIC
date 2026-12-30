<script setup lang="ts">
import { computed } from 'vue'
import { Check, Play } from 'lucide-vue-next'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { RITMO_POR_ID } from '../../../compartilhado/ritmos'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import type { Musica } from '../musicas.tipos'
import { musicaNoInstrumento } from '../musicas.instrumento'

// #region Linha do índice do caderno de cifras
const props = defineProps<{ musica: Musica; numero: number }>()
// Acordes no instrumento do aluno (E5/G5 na guitarra), iguais aos da página da música
const preferencias = usePreferencias()
const acordes = computed(() => musicaNoInstrumento(props.musica, preferencias.instrumento).acordes)
const jornada = useJornada()
// Já tocada inteira (registrada pelo player)
const tocada = computed(() => jornada.dados.musicas.includes(props.musica.id))
const NIVEIS = ['', 'Iniciante', 'Básico', 'Intermediário'] as const
const numero = computed(() => String(props.numero).padStart(2, '0'))
// #endregion
</script>

<template>
    <li class="linha-musica" :class="{ 'linha-musica--tocada': tocada }">
        <RouterLink :to="`/musicas/${musica.id}`" class="linha-musica__link">
            <span class="linha-musica__numero">{{ numero }}</span>
            <span class="linha-musica__corpo">
                <span class="linha-musica__titulo">
                    {{ musica.titulo }}
                    <span v-if="tocada" class="linha-musica__selo"><Check aria-hidden="true" />Tocada inteira</span>
                </span>
                <span class="linha-musica__meta">
                    {{ NIVEIS[musica.nivel] }} · {{ musica.compasso }}/4 · {{ musica.bpm }} bpm ·
                    {{ RITMO_POR_ID[musica.ritmo].nome }} · {{ musica.origem }}
                </span>
            </span>
            <span class="linha-musica__acordes" :aria-label="`Acordes: ${acordes.map(preferencias.rotulo).join(', ')}`">
                <span v-for="a in acordes" :key="a" class="linha-musica__acorde">{{ preferencias.rotulo(a) }}</span>
            </span>
            <span class="linha-musica__tocar" aria-hidden="true"><Play /></span>
        </RouterLink>
    </li>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Linha: número, título, acordes e play */
.linha-musica {
    @apply border-b border-borda;
}
.linha-musica__link {
    @apply transicao grid grid-cols-[min(2.5rem,11vw)_minmax(0,1fr)_auto] items-center gap-x-[min(1rem,4vw)] gap-y-2 py-4 hover:bg-superficie-1 sm:grid-cols-[3.5rem_1fr_auto_auto] sm:px-2;
}
.linha-musica__numero {
    @apply font-mono text-xl text-texto-3 sm:text-2xl;
}
.linha-musica__link:hover .linha-musica__numero {
    @apply text-marca;
}
.linha-musica__corpo {
    @apply flex min-w-0 flex-col gap-1;
}
.linha-musica__titulo {
    @apply flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-xl leading-tight wrap-anywhere font-black tracking-tight text-texto sm:text-2xl;
}
.linha-musica__selo {
    @apply inline-flex items-center gap-1 font-sans text-legenda font-bold text-sucesso;
}
.linha-musica__selo :deep(svg) {
    @apply h-3.5 w-3.5;
}
.linha-musica__meta {
    @apply text-legenda text-pretty text-texto-3;
}
/* #endregion */

/* #region Acordes como cifra (mono) e botão redondo de tocar */
.linha-musica__acordes {
    @apply col-start-2 flex flex-wrap gap-x-3 font-mono text-base text-destaque sm:col-start-3 sm:row-start-1;
}
.linha-musica__tocar {
    @apply transicao col-start-3 row-start-1 flex size-[min(2.75rem,15vw)] items-center justify-center rounded-full border border-borda-forte text-texto-2 sm:col-start-4 sm:row-start-1;
}
.linha-musica__link:hover .linha-musica__tocar {
    @apply border-marca bg-marca text-tinta;
}
.linha-musica__tocar :deep(svg) {
    @apply h-4 w-4;
}
/* #endregion */
</style>
