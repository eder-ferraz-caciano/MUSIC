<script setup lang="ts">
import { ROOT_NOTES } from '../escalas.dados'

// #region Entradas: tom escolhido (v-model) e rótulo para o texto de apoio
const tom = defineModel<number>({ required: true })
defineProps<{ rotuloTom: string }>()
// #endregion
</script>

<template>
    <!-- #region Seletor de tom (nota raiz) -->
    <div class="seletor-tom">
        <div class="seletor-tom__campo">
            <label for="escalas-seletor-tom" class="seletor-tom__rotulo">Tom (raiz)</label>
            <select id="escalas-seletor-tom" v-model="tom" class="seletor-tom__select">
                <option v-for="nota in ROOT_NOTES" :key="nota.value" :value="nota.value">
                    {{ nota.label }}
                </option>
            </select>
        </div>
        <p class="seletor-tom__ajuda">
            Escala de <strong class="seletor-tom__destaque">{{ rotuloTom }}</strong> — todos os shapes recalculam
            automaticamente.
        </p>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Campo de tom + texto de apoio */
.seletor-tom {
    @apply flex flex-wrap items-end gap-x-4 gap-y-2;
}
.seletor-tom__campo {
    @apply flex flex-col gap-1.5;
}
.seletor-tom__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-tom__select {
    @apply transicao h-10 min-w-40 cursor-pointer rounded-controle border border-borda bg-superficie-2 px-3 text-sm font-semibold text-texto hover:border-borda-forte focus:border-marca focus:outline-none;
}
.seletor-tom__ajuda {
    @apply pb-2.5 text-legenda text-texto-3;
}
.seletor-tom__destaque {
    @apply text-texto;
}
/* #endregion */
</style>
