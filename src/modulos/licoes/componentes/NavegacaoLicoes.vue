<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import type { IdLicao } from '../../../compartilhado/progresso.estado'

// #region Capítulos do curso: número, título, resumo e se já foi concluído
const progresso = useProgressStore()
const CAPITULOS: readonly { id: IdLicao | 'guitarra'; numero: string; rotulo: string; resumo: string; rota: string }[] =
    [
        {
            id: 'intro',
            numero: '01',
            rotulo: 'Introdução',
            resumo: 'As 12 notas e o braço',
            rota: '/licoes/introducao',
        },
        { id: 'chords', numero: '02', rotulo: 'Acordes', resumo: 'Abertos, CAGED e pestana', rota: '/licoes/acordes' },
        {
            id: 'scales',
            numero: '03',
            rotulo: 'Escalas',
            resumo: 'Pentatônica e 3 notas por corda',
            rota: '/licoes/escalas',
        },
        {
            id: 'guitarra',
            numero: '04',
            rotulo: 'Guitarra',
            resumo: 'Power chords, abafado e bends',
            rota: '/licoes/guitarra',
        },
    ]
// A lição de guitarra ainda não entra no progresso dos módulos
const concluido = (id: IdLicao | 'guitarra') => id !== 'guitarra' && progresso.isLessonComplete(id)
// #endregion
</script>

<template>
    <nav class="capitulos" aria-label="Capítulos das lições">
        <RouterLink
            v-for="c in CAPITULOS"
            :key="c.id"
            :to="c.rota"
            class="capitulos__item"
            active-class="capitulos__item--ativo"
        >
            <span class="capitulos__numero">{{ c.numero }}</span>
            <span class="capitulos__textos">
                <span class="capitulos__rotulo">{{ c.rotulo }}</span>
                <span class="capitulos__resumo">{{ c.resumo }}</span>
            </span>
            <span v-if="concluido(c.id)" class="capitulos__feito" aria-label="concluído">
                <Check aria-hidden="true" />
            </span>
        </RouterLink>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Três capítulos lado a lado; o atual ganha filete laranja em cima */
.capitulos {
    @apply grid grid-cols-2 gap-px sm:grid-cols-4 overflow-hidden rounded-cartao border border-borda bg-borda;
}
.capitulos__item {
    @apply transicao relative flex flex-col items-start gap-1 bg-superficie-1 p-3 hover:bg-superficie-2 sm:flex-row sm:gap-3 sm:p-4;
}
.capitulos__item--ativo {
    @apply bg-superficie-2 shadow-[inset_0_3px_0_var(--color-marca)];
}
.capitulos__numero {
    @apply font-display text-2xl leading-none font-black text-texto-3 sm:text-3xl;
}
.capitulos__item--ativo .capitulos__numero {
    @apply text-marca;
}
.capitulos__textos {
    @apply flex min-w-0 flex-col;
}
.capitulos__rotulo {
    @apply truncate text-sm font-bold text-texto;
}
.capitulos__resumo {
    @apply hidden text-legenda text-texto-3 sm:block;
}
.capitulos__feito {
    @apply absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-sucesso/20 text-sucesso;
}
.capitulos__feito :deep(svg) {
    @apply h-3 w-3;
}
/* #endregion */
</style>
