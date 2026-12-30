<script setup lang="ts">
import { computed } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { CAPO_MAX, casaDoCapo } from '../dicionario.acordes'

// #region Capotraste: sempre para cima, parando em 0 e 11
const semitons = defineModel<number>({ required: true })
const capo = computed(() => casaDoCapo(semitons.value))
const transpor = (passo: number) => (semitons.value = casaDoCapo(semitons.value + passo))
// #endregion
</script>

<template>
    <div class="transpor" role="group" aria-label="Capotraste">
        <span class="transpor__rotulo">Capo</span>
        <Botao tamanho="sm" aria-label="Capo uma casa abaixo" :disabled="capo === 0" @click="transpor(-1)">
            <Minus aria-hidden="true" />
        </Botao>
        <span class="transpor__valor" aria-live="polite">{{ capo === 0 ? 'Sem capo' : `Casa ${capo}` }}</span>
        <Botao tamanho="sm" aria-label="Capo uma casa acima" :disabled="capo === CAPO_MAX" @click="transpor(1)">
            <Plus aria-hidden="true" />
        </Botao>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Rótulo, menos, casa e mais */
.transpor {
    @apply flex-wrap flex items-center gap-2;
}
.transpor__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
/* Largura fixa: os botões −/+ não mudam de lugar ao trocar o texto */
.transpor__valor {
    @apply w-20 shrink-0 text-center text-legenda whitespace-nowrap text-texto-2 tabular-nums;
}
/* #endregion */
</style>
