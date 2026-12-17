<script setup lang="ts">
import { ref, watch } from 'vue'
import MenuTopo from '../../componentes/MenuTopo.vue'
import AbaAcordes from './componentes/AbaAcordes.vue'
import AbaProgressoes from './componentes/AbaProgressoes.vue'
import BarraAbas from './componentes/BarraAbas.vue'
import BarraRitmo from './componentes/BarraRitmo.vue'
import { proverEstadoDicionario } from './dicionario.estado'
import type { Aba } from './dicionario.tipos'

// #region Estado da tela: aba ativa e estado compartilhado com os filhos
const aba = ref<Aba>('acordes')
const { parar } = proverEstadoDicionario()

/** Trocar de aba interrompe a reprodução em andamento. */
watch(aba, parar)
// #endregion
</script>

<template>
    <div class="tela-dicionario">
        <MenuTopo />
        <BarraAbas v-model="aba" />
        <BarraRitmo />
        <AbaAcordes v-if="aba === 'acordes'" />
        <AbaProgressoes v-else />
    </div>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Tela */
.tela-dicionario {
    @apply min-h-screen bg-zinc-950 font-sans text-zinc-50;
}
/* #endregion */
</style>
