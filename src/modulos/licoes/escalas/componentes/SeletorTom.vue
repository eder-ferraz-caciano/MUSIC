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
        <div class="seletor-tom__linha">
            <div class="seletor-tom__campo">
                <label for="escalas-seletor-tom" class="seletor-tom__rotulo">Tom / Root</label>
                <select id="escalas-seletor-tom" v-model="tom" class="seletor-tom__select">
                    <option v-for="nota in ROOT_NOTES" :key="nota.value" :value="nota.value">
                        {{ nota.label }}
                    </option>
                </select>
            </div>
            <div class="seletor-tom__ajuda">
                Escala de <strong class="seletor-tom__destaque">{{ rotuloTom }}</strong> — todos os shapes recalculam
                automaticamente!
            </div>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Caixa do seletor de tom */
.seletor-tom {
    @apply mb-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4;
}
.seletor-tom__linha {
    @apply flex flex-wrap items-center gap-4;
}
.seletor-tom__campo {
    @apply flex items-center gap-2;
}
.seletor-tom__rotulo {
    @apply text-xs font-bold tracking-wider text-zinc-500 uppercase;
}
.seletor-tom__select {
    @apply cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm font-bold text-white focus:border-purple-500 focus:outline-none;
}
/* #endregion */

/* #region Texto de apoio */
.seletor-tom__ajuda {
    @apply text-sm text-zinc-500;
}
.seletor-tom__destaque {
    @apply text-white;
}
/* #endregion */
</style>
