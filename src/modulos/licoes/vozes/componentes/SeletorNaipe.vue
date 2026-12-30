<script setup lang="ts">
import { computed } from 'vue'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { DADOS_NAIPE, NAIPES, type Naipe } from '../../../../compartilhado/teoria'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'

// #region Naipe da pessoa: vale em todas as aulas de vozes e fica salvo
withDefaults(defineProps<{ rotulo?: string; dica?: string }>(), {
    rotulo: 'Sua voz',
    dica: 'Não sabe? Escolha a mais parecida, ou meça na aula “Sua extensão”.',
})
const aprendizados = useAprendizados()
const naipe = computed({
    get: () => aprendizados.dados.voz.naipe,
    set: (n: Naipe | undefined) => n && aprendizados.definirNaipe(n),
})
const OPCOES = NAIPES.map((n) => ({ id: n, rotulo: DADOS_NAIPE[n].nome }))
// #endregion
</script>

<template>
    <div class="seletor-naipe">
        <SeletorOpcoes v-model="naipe" :rotulo="rotulo" :opcoes="OPCOES" />
        <p class="seletor-naipe__descricao">
            <template v-if="naipe">{{ DADOS_NAIPE[naipe].nome }}: {{ DADOS_NAIPE[naipe].descricao }}.</template>
            <template v-else>{{ dica }}</template>
        </p>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Descrição do naipe escolhido */
.seletor-naipe {
    @apply flex flex-col gap-2;
}
.seletor-naipe__descricao {
    @apply text-legenda text-texto-2;
}
/* #endregion */
</style>
