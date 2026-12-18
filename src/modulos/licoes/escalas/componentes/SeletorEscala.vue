<script setup lang="ts">
import { scaleTemplateKeys, type ScaleDef } from '../escalas.dados'

// #region Entradas: escalas do tom atual e chave escolhida (v-model)
const chaveEscala = defineModel<string>({ required: true })
defineProps<{ escalas: Record<string, ScaleDef> }>()
// #endregion
</script>

<template>
    <!-- #region Lista compacta de escalas -->
    <div class="seletor-escala">
        <label for="escalas-seletor-escala" class="seletor-escala__rotulo">Escala</label>
        <select id="escalas-seletor-escala" v-model="chaveEscala" class="seletor-escala__select">
            <option v-for="chave in scaleTemplateKeys" :key="chave" :value="chave">
                {{ escalas[chave]?.name }}
            </option>
        </select>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Campo de escala (mesmo visual do seletor de tom) */
.seletor-escala {
    @apply flex w-full flex-col gap-1.5;
}
.seletor-escala__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-escala__select {
    @apply transicao h-10 w-full min-w-48 cursor-pointer rounded-controle border border-borda bg-superficie-2 px-3 text-sm font-semibold text-texto hover:border-borda-forte focus:border-marca focus:outline-none;
}
/* #endregion */
</style>
