<script setup lang="ts">
import { computed } from 'vue'
import type { Ritmo } from '../compartilhado/ritmos/ritmos.tipos'
import CelulaRitmo from './CelulaRitmo.vue'
import { descricaoDoRitmo, gruposDaGrade, legendaDoRitmo } from './GradeRitmo.rotulos'

// #region Notação da batida com cursor; `celulaAtual` vem do relógio do áudio (-1 parado)
const props = withDefaults(defineProps<{ ritmo: Ritmo; celulaAtual?: number; comLegenda?: boolean }>(), {
    celulaAtual: -1,
    comLegenda: true,
})
const grupos = computed(() => gruposDaGrade(props.ritmo))
const legenda = computed(() => legendaDoRitmo(props.ritmo))
/** No celular, grupos de 4 células quebram em pares e os de 6 ocupam a linha toda. */
const porGrupo = computed(() => grupos.value[0]?.celulas.length ?? 0)
// #endregion
</script>

<template>
    <figure class="grade-ritmo">
        <div
            class="grade-ritmo__tempos"
            :class="{
                'grade-ritmo__tempos--largos': porGrupo === 4,
                'grade-ritmo__tempos--inteiros': porGrupo > 4,
            }"
            :style="{ '--grupos': grupos.length }"
            role="img"
            :aria-label="descricaoDoRitmo(ritmo)"
        >
            <div
                v-for="(g, i) in grupos"
                :key="i"
                class="grade-ritmo__tempo"
                :class="{ 'grade-ritmo__tempo--compasso': g.abreCompasso }"
                aria-hidden="true"
            >
                <CelulaRitmo v-for="c in g.celulas" :key="c.indice" :celula="c" :atual="c.indice === celulaAtual" />
            </div>
        </div>
        <figcaption v-if="comLegenda" class="grade-ritmo__legenda">
            <span v-if="ritmo.suingue > 0.5" class="grade-ritmo__suingue">
                Suingado: a segunda nota de cada par chega atrasada.
            </span>
            <span v-for="l in legenda" :key="l.simbolo" class="grade-ritmo__item">
                <span class="grade-ritmo__simbolo" aria-hidden="true">{{ l.simbolo }}</span>
                {{ l.texto }}
            </span>
        </figcaption>
    </figure>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Grade: um bloco por tempo; a largura do próprio bloco decide a quebra */
.grade-ritmo {
    @apply @container m-0 flex w-full flex-col gap-3;
}
.grade-ritmo__tempos {
    @apply grid gap-x-1.5 gap-y-2;
    grid-template-columns: repeat(var(--grupos), minmax(0, 1fr));
}
.grade-ritmo__tempos--largos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}
.grade-ritmo__tempos--inteiros {
    grid-template-columns: minmax(0, 1fr);
}
/* Letra muito ampliada no celular: um tempo por linha */
@media (width < 19rem) {
    .grade-ritmo__tempos--largos {
        grid-template-columns: minmax(0, 1fr);
    }
}
@container (min-width: 36rem) {
    .grade-ritmo__tempos--largos,
    .grade-ritmo__tempos--inteiros {
        grid-template-columns: repeat(var(--grupos), minmax(0, 1fr));
    }
}
.grade-ritmo__tempo {
    @apply flex min-w-0 rounded-controle bg-superficie-2 p-0.5;
}
/* Começo de compasso: barra laranja, como na partitura */
.grade-ritmo__tempo--compasso {
    box-shadow: inset 2px 0 0 var(--color-marca);
}
/* #endregion */

/* #region Legenda: só os símbolos deste ritmo */
.grade-ritmo__legenda {
    @apply flex flex-wrap gap-x-4 gap-y-1.5 text-legenda text-texto-2;
}
.grade-ritmo__item {
    @apply inline-flex items-baseline gap-1.5;
}
.grade-ritmo__simbolo {
    @apply font-mono font-bold text-destaque;
}
.grade-ritmo__suingue {
    @apply w-full font-semibold text-marca-clara;
}
/* #endregion */
</style>
