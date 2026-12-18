<script setup lang="ts">
import { ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { usarAtalhos, type AcaoAtalho } from './compartilhado/atalhos'
import AjudaAtalhos from './componentes/AjudaAtalhos.vue'

// #region Atalhos globais: "?" abre a ajuda, "g + letra" navega
const roteador = useRouter()
const ajudaAberta = ref(false)

const DESTINOS: Record<Exclude<AcaoAtalho, 'ajuda'>, string> = {
    dicionario: '/dicionario',
    licoes: '/licoes/introducao',
    praticar: '/praticar/treino',
    inicio: '/painel',
}

usarAtalhos((acao) => {
    if (acao === 'ajuda') ajudaAberta.value = true
    else if (!ajudaAberta.value) roteador.push(DESTINOS[acao])
})
// #endregion
</script>

<template>
    <!-- #region Casca do app: rota atual + ajuda de atalhos -->
    <div class="app">
        <RouterView />
        <AjudaAtalhos v-model="ajudaAberta" />
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "./estilos/principal.css";

/* #region Fundo e tipografia globais */
.app {
    @apply min-h-screen;
}
/* #endregion */
</style>
