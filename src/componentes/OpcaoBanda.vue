<script setup lang="ts">
import { computed } from 'vue'
import { Drum } from 'lucide-vue-next'
import { audio } from '../compartilhado/audio'
import { VOLTAS_SEM_BANDA, type UsoBanda } from '../compartilhado/banda.preferida'
import Botao from './Botao.vue'

// #region Liga/desliga a banda e a entrada gradual (escolhas salvas no aparelho)
const props = defineProps<{ banda: UsoBanda; tocando: boolean }>()
const gradual = computed({
    get: () => props.banda.introduzir.value,
    set: (v) => props.banda.definirIntroduzir(v),
})
// #endregion
</script>

<template>
    <div class="opcao-banda">
        <Botao
            tamanho="sm"
            :ativo="banda.ligada.value"
            :aria-pressed="banda.ligada.value"
            @click="banda.alternar(tocando)"
        >
            <Drum aria-hidden="true" />Banda
        </Botao>
        <label v-if="banda.ligada.value" class="opcao-banda__gradual">
            <input v-model="gradual" type="checkbox" class="opcao-banda__caixa" />
            Entrar só após {{ VOLTAS_SEM_BANDA }} voltas
        </label>
        <span v-if="tocando && banda.esperando.value" class="opcao-banda__espera">
            {{ banda.faltam.value === 1 ? 'entra na próxima volta' : `faltam ${banda.faltam.value} voltas` }}
        </span>
        <span v-if="banda.ligada.value && audio.bandaIncompleta.value" class="opcao-banda__espera" role="status">
            Parte da banda não carregou. Toque de novo para tentar.
        </span>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Botão, caixa de seleção e aviso na mesma linha */
.opcao-banda {
    @apply flex flex-wrap items-center gap-x-3 gap-y-2;
}
.opcao-banda__gradual {
    @apply flex min-h-10 cursor-pointer items-center gap-2 text-legenda text-texto-2;
}
.opcao-banda__caixa {
    @apply h-4 w-4 accent-marca;
}
.opcao-banda__espera {
    @apply text-legenda text-destaque;
}
/* #endregion */
</style>
