<script setup lang="ts">
import BotaoMatiz from '../../../../componentes/BotaoMatiz.vue'
import type { ScaleDef } from '../escalas.dados'

// #region Entradas: escala ativa e índice do shape escolhido (v-model)
const indiceShape = defineModel<number>({ required: true })
defineProps<{ escala: ScaleDef }>()
// #endregion
</script>

<template>
    <!-- #region Botões de shape (posições no braço) -->
    <div class="seletor-shape">
        <div class="seletor-shape__cabecalho">
            <h3 class="seletor-shape__titulo">Shape</h3>
            <span class="seletor-shape__contagem">{{ escala.shapes.length }} posições no braço</span>
        </div>
        <div class="seletor-shape__lista" role="group" aria-label="Shape">
            <BotaoMatiz
                v-for="(shape, indice) in escala.shapes"
                :key="indice"
                :matiz="escala.matiz"
                :ativo="indiceShape === indice"
                @click="indiceShape = indice"
            >
                {{ shape.name }}
            </BotaoMatiz>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Caixa do seletor de shape */
.seletor-shape {
    @apply mb-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4;
}
.seletor-shape__cabecalho {
    @apply mb-3 flex items-center gap-3;
}
.seletor-shape__titulo {
    @apply text-xs font-bold tracking-wider text-zinc-500 uppercase;
}
.seletor-shape__contagem {
    @apply text-xs text-zinc-600;
}
.seletor-shape__lista {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
