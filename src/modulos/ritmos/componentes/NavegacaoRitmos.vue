<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowRight, Music } from 'lucide-vue-next'
import { RITMOS, type Ritmo } from '../../../compartilhado/ritmos'
import { MUSICAS } from '../../musicas/musicas.dados'

// #region Anterior e próximo na ordem de aprendizado, e músicas para usar o ritmo
const props = defineProps<{ ritmo: Ritmo }>()
const posicao = computed(() => RITMOS.indexOf(props.ritmo))
const anterior = computed(() => RITMOS[posicao.value - 1])
const proximo = computed(() => RITMOS[posicao.value + 1])
const musicas = computed(() => MUSICAS.filter((m) => m.ritmo === props.ritmo.id))
// #endregion
</script>

<template>
    <nav v-if="musicas.length" class="musicas-ritmo" aria-label="Músicas com este ritmo">
        <span class="musicas-ritmo__titulo">Use numa música:</span>
        <RouterLink v-for="m in musicas" :key="m.id" :to="`/musicas/${m.id}`" class="musicas-ritmo__link">
            <Music aria-hidden="true" />{{ m.titulo }}
        </RouterLink>
    </nav>
    <nav class="navegacao-ritmos" aria-label="Ordem de aprendizado">
        <RouterLink v-if="anterior" :to="`/ritmos/${anterior.id}`" class="navegacao-ritmos__link">
            <ArrowLeft aria-hidden="true" />
            <span class="navegacao-ritmos__texto"><small>Anterior</small>{{ anterior.nome }}</span>
        </RouterLink>
        <RouterLink
            v-if="proximo"
            :to="`/ritmos/${proximo.id}`"
            class="navegacao-ritmos__link navegacao-ritmos__link--proximo"
        >
            <span class="navegacao-ritmos__texto"><small>Próximo</small>{{ proximo.nome }}</span>
            <ArrowRight aria-hidden="true" />
        </RouterLink>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Músicas que usam o ritmo */
.musicas-ritmo {
    @apply flex flex-wrap items-center gap-3;
}
.musicas-ritmo__titulo {
    @apply text-legenda text-texto-3;
}
.musicas-ritmo__link {
    @apply transicao inline-flex h-10 items-center gap-2 rounded-full border border-borda bg-superficie-2 px-4 text-legenda font-semibold text-texto hover:border-borda-forte hover:bg-superficie-3;
}
.musicas-ritmo__link :deep(svg) {
    @apply h-4 w-4 text-marca-clara;
}
/* #endregion */

/* #region Anterior / próximo */
.navegacao-ritmos {
    @apply grid grid-cols-2 gap-3 border-t border-borda pt-6;
}
.navegacao-ritmos__link {
    @apply transicao flex min-h-14 min-w-0 items-center gap-3 rounded-cartao border border-borda bg-superficie-1 p-3 font-semibold text-texto hover:border-borda-forte hover:bg-superficie-2;
}
.navegacao-ritmos__link--proximo {
    @apply col-start-2 justify-end text-right;
}
.navegacao-ritmos__link :deep(svg) {
    @apply h-5 w-5 shrink-0 text-marca-clara;
}
.navegacao-ritmos__texto {
    @apply flex min-w-0 flex-col wrap-anywhere;
}
.navegacao-ritmos__texto small {
    @apply text-legenda font-normal text-texto-3;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .navegacao-ritmos {
        @apply grid-cols-1;
    }
    .navegacao-ritmos__link--proximo {
        @apply col-start-1;
    }
}
/* #endregion */
</style>
