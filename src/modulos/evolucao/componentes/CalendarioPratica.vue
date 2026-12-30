<script setup lang="ts">
import { computed } from 'vue'
import { calendarioPratica, rotulosCalendario } from '../evolucao'

// #region Calendário das últimas 12 semanas: um quadrado por dia praticado
const props = defineProps<{ dias: readonly string[]; hoje: string }>()
const quadros = computed(() => calendarioPratica(props.dias, props.hoje))
const rotulos = computed(() => rotulosCalendario(quadros.value))
const total = computed(() => quadros.value.filter((q) => q.praticou).length)
const legenda = computed(() => `${total.value} ${total.value === 1 ? 'dia' : 'dias'} de prática nas últimas 12 semanas`)
// #endregion
</script>

<template>
    <figure class="calendario">
        <div class="calendario__corpo">
            <span class="calendario__canto" aria-hidden="true" />
            <span v-for="(m, i) in rotulos.colunas" :key="'m' + i" class="calendario__mes" aria-hidden="true">{{
                m
            }}</span>
            <div class="calendario__semana" aria-hidden="true">
                <span v-for="(d, i) in rotulos.linhas" :key="'s' + i" class="calendario__dia-semana">{{
                    i % 2 === 0 ? d : ''
                }}</span>
            </div>
            <div class="calendario__grade" role="img" :aria-label="legenda">
                <span
                    v-for="q in quadros"
                    :key="q.data"
                    class="calendario__dia"
                    :class="{ 'calendario__dia--praticou': q.praticou }"
                    :title="`${q.data}${q.praticou ? ' · praticou' : ''}`"
                />
            </div>
        </div>
        <figcaption class="calendario__legenda">{{ legenda }}</figcaption>
    </figure>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* Letra ampliada: o calendário rola sozinho, a página não */
.calendario {
    @apply min-w-0 overflow-x-auto;
}
/* #region Rótulos: meses em cima, dias da semana à esquerda */
.calendario__corpo {
    @apply grid w-max grid-cols-[auto_repeat(12,auto)] gap-x-1 gap-y-1;
}
.calendario__canto {
    @apply block;
}
.calendario__mes {
    @apply w-3.5 font-mono text-[11px] whitespace-nowrap text-texto-3 sm:w-4;
}
.calendario__semana {
    @apply grid grid-rows-7 gap-1 pr-1;
}
.calendario__dia-semana {
    @apply h-3.5 font-mono text-[10px] leading-3.5 text-texto-3 sm:h-4 sm:leading-4;
}
.calendario__grade {
    @apply col-span-12;
}
/* #endregion */

/* #region Colunas = semanas, linhas = dias */
.calendario__grade {
    @apply grid w-max grid-flow-col grid-rows-7 gap-1;
}
.calendario__dia {
    @apply h-3.5 w-3.5 rounded-[3px] bg-superficie-3 sm:h-4 sm:w-4;
}
.calendario__dia--praticou {
    @apply bg-marca;
}
.calendario__legenda {
    @apply mt-3 text-legenda text-texto-3;
}
/* #endregion */
</style>
