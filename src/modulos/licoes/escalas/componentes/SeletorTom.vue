<script setup lang="ts">
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { ROOT_NOTES, rotuloDoTom } from '../escalas.dados'

const preferencias = usePreferencias()

// #region Entrada: tom escolhido (v-model)
const tom = defineModel<number>({ required: true })
// #endregion
</script>

<template>
    <!-- #region Seletor de tom (nota raiz) -->
    <div class="seletor-tom">
        <div class="seletor-tom__campo">
            <label for="escalas-seletor-tom" class="seletor-tom__rotulo">Tom</label>
            <select id="escalas-seletor-tom" v-model="tom" class="seletor-tom__select">
                <option v-for="nota in ROOT_NOTES" :key="nota.value" :value="nota.value">
                    {{ rotuloDoTom(nota.value, preferencias.notacao) }}
                </option>
            </select>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Campo de tom */
.seletor-tom {
    @apply flex;
}
.seletor-tom__campo {
    @apply flex w-full flex-col gap-1.5;
}
.seletor-tom__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-tom__select {
    @apply transicao h-10 w-full min-w-0 cursor-pointer rounded-controle border border-borda bg-superficie-2 px-3 text-sm font-semibold text-texto hover:border-borda-forte focus:border-marca focus:outline-none;
}
/* #endregion */
</style>
