<script setup lang="ts">
import { GraduationCap, Grid3x3, Music2 } from 'lucide-vue-next'

// #region Lições da trilha (links entre as telas irmãs)
const licoes = [
    { rotulo: 'Introdução', rota: '/licoes/introducao', icone: GraduationCap },
    { rotulo: 'Acordes', rota: '/licoes/acordes', icone: Music2 },
    { rotulo: 'Escalas', rota: '/licoes/escalas', icone: Grid3x3 },
] as const
// #endregion
</script>

<template>
    <nav class="navegacao-licoes" aria-label="Lições">
        <RouterLink
            v-for="l in licoes"
            :key="l.rota"
            :to="l.rota"
            class="navegacao-licoes__link"
            active-class="navegacao-licoes__link--ativo"
        >
            <component :is="l.icone" class="navegacao-licoes__icone" aria-hidden="true" />
            <span>{{ l.rotulo }}</span>
        </RouterLink>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Trilho de links em pílula (mesmo visual de Abas) */
.navegacao-licoes {
    @apply inline-flex gap-1 self-start max-w-full scrollbar-none overflow-x-auto rounded-full border border-borda bg-superficie-1 p-1;
}
.navegacao-licoes__link {
    @apply transicao flex h-8 shrink-0 items-center gap-2 rounded-full px-4 text-legenda font-semibold text-texto-2 hover:text-texto;
}
.navegacao-licoes__link--ativo,
.navegacao-licoes__link--ativo:hover {
    @apply bg-marca-escura text-white shadow-marca;
}
.navegacao-licoes__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */
</style>
