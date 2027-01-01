<script setup lang="ts">
import type { Comparacao } from '../evolucao'

// #region "Dia 1 × hoje": dois números grandes e a leitura em uma frase
defineProps<{ comparacao: Comparacao; unidade: string; titulo: string }>()
const curta = (d: string) => d.slice(8, 10) + '/' + d.slice(5, 7)
// #endregion
</script>

<template>
    <section class="dia-um" :aria-label="titulo">
        <p class="dia-um__titulo">{{ titulo }}</p>
        <div class="dia-um__numeros">
            <p class="dia-um__marca">
                <span class="dia-um__rotulo">Dia 1 · {{ curta(comparacao.primeiro.data) }}</span>
                <span class="dia-um__valor dia-um__valor--antes">{{ comparacao.primeiro.valor }}</span>
            </p>
            <span class="dia-um__seta" aria-hidden="true">→</span>
            <p class="dia-um__marca">
                <span class="dia-um__rotulo">Última · {{ curta(comparacao.hoje.data) }}</span>
                <span class="dia-um__valor">{{ comparacao.hoje.valor }}</span>
            </p>
            <span class="dia-um__unidade">{{ unidade }}</span>
        </div>
        <p class="dia-um__frase">{{ comparacao.frase }}</p>
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Comparação em destaque tipográfico, sem cartão escuro */
.dia-um {
    @apply flex flex-col gap-2 border-l-4 border-marca pl-4;
}
.dia-um__titulo {
    @apply text-legenda font-semibold tracking-wide text-texto-2 uppercase;
}
.dia-um__numeros {
    @apply flex flex-wrap items-end gap-x-4 gap-y-1;
}
.dia-um__marca {
    @apply flex flex-col;
}
.dia-um__rotulo {
    @apply font-mono text-legenda text-texto-3;
}
.dia-um__valor {
    @apply font-mono text-5xl leading-none font-bold text-texto tabular-nums;
}
.dia-um__valor--antes {
    @apply text-texto-3;
}
.dia-um__seta {
    @apply pb-1 text-3xl text-marca;
}
.dia-um__unidade {
    @apply pb-1 text-corpo text-texto-2;
}
.dia-um__frase {
    @apply text-corpo text-texto;
}
/* #endregion */
</style>
