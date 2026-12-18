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
        <p id="rotulo-seletor-shape" class="seletor-shape__rotulo">Shape · {{ escala.shapes.length }} posições</p>
        <div class="seletor-shape__lista" role="group" aria-labelledby="rotulo-seletor-shape">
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

/* #region Grupo de shapes */
.seletor-shape {
    @apply flex flex-col gap-2;
}
.seletor-shape__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-shape__lista {
    @apply scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1;
}
/* #endregion */
</style>
