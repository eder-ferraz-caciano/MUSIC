<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { CURSOS, rotaDaAula, type IdCurso } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'

// #region Aulas do curso, na ordem; todas ficam abertas
defineProps<{ curso: IdCurso; atual: string }>()
const aprendizados = useAprendizados()
// #endregion
</script>

<template>
    <nav class="aulas" :aria-label="`Aulas de ${CURSOS[curso].titulo}`">
        <RouterLink
            v-for="(a, i) in CURSOS[curso].aulas"
            :key="a.id"
            :to="rotaDaAula(curso, a.id)"
            class="aulas__item"
            :class="{ 'aulas__item--atual': a.id === atual }"
            :aria-label="`Aula ${i + 1}: ${a.titulo}${aprendizados.concluida(curso, a.id) ? ', concluída' : ''}`"
            :aria-current="a.id === atual ? 'page' : undefined"
        >
            <span class="aulas__numero" :class="{ 'aulas__numero--feita': aprendizados.concluida(curso, a.id) }">
                <Check v-if="aprendizados.concluida(curso, a.id)" class="aulas__check" aria-hidden="true" />
                <template v-else>{{ i + 1 }}</template>
            </span>
            <span class="aulas__textos">
                <span class="aulas__titulo">{{ a.titulo }}</span>
                <span class="aulas__resumo">{{ a.resumo }}</span>
            </span>
        </RouterLink>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Celular: só os números, numa linha (o título está no topo da tela); depois, 2 ou 3 colunas */
.aulas {
    @apply grid grid-cols-6 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-3;
}
.aulas__item {
    @apply transicao flex min-h-11 items-center justify-center gap-3 rounded-controle border border-borda bg-superficie-1 hover:bg-superficie-2 sm:justify-start sm:p-3;
}
.aulas__item--atual {
    @apply border-marca/60 bg-superficie-2;
}
.aulas__numero {
    @apply flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-superficie-3 font-mono text-sm text-texto-2;
}
.aulas__item--atual .aulas__numero {
    @apply bg-marca text-tinta;
}
.aulas__numero--feita,
.aulas__item--atual .aulas__numero--feita {
    @apply bg-sucesso/20 text-sucesso;
}
.aulas__check {
    @apply h-4 w-4;
}
.aulas__textos {
    @apply hidden min-w-0 flex-col sm:flex;
}
.aulas__titulo {
    @apply text-sm font-bold wrap-anywhere text-texto;
}
.aulas__resumo {
    @apply text-legenda text-texto-3;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .aulas {
        @apply grid-cols-3;
    }
}
/* #endregion */
</style>
