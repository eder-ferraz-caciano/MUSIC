<script setup lang="ts">
import { ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { usarAtalhos, type AcaoAtalho } from './compartilhado/atalhos'
import AjudaAtalhos from './componentes/AjudaAtalhos.vue'
import AvisoSom from './componentes/AvisoSom.vue'
import BarraCarregando from './componentes/BarraCarregando.vue'
import AvisoVersao from './componentes/AvisoVersao.vue'
import { usarFocoFirme } from './compartilhado/foco'
import AvisoArmazenamento from './componentes/AvisoArmazenamento.vue'

// #region Pular para o conteúdo: foca o <main> da tela atual
const pularParaConteudo = () => {
    const main = document.querySelector<HTMLElement>('main')
    if (!main) return
    main.setAttribute('tabindex', '-1')
    main.focus()
}
// #endregion

usarFocoFirme()

// #region Atalhos globais: "?" abre a ajuda, "g + letra" navega
const roteador = useRouter()
const ajudaAberta = ref(false)

const DESTINOS: Record<Exclude<AcaoAtalho, 'ajuda'>, string> = {
    dicionario: '/dicionario',
    licoes: '/licoes/introducao',
    praticar: '/praticar/treino',
    ritmos: '/ritmos',
    inicio: '/painel',
}

usarAtalhos((acao) => {
    if (acao === 'ajuda') ajudaAberta.value = true
    else if (!ajudaAberta.value) roteador.push(DESTINOS[acao])
})
// #endregion
</script>

<template>
    <!-- #region Casca do app: rota atual, ajuda de atalhos e aviso de som -->
    <div class="app">
        <!-- Primeiro Tab: pula o menu e leva o foco ao conteúdo (o href não muda a rota do hash router) -->
        <a href="#conteudo" class="pular-conteudo" @click.prevent="pularParaConteudo">Pular para o conteúdo</a>
        <AvisoArmazenamento />
        <AvisoVersao />
        <AvisoSom global />
        <BarraCarregando />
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

/* #region Link de pular: invisível até receber foco pelo teclado */
.pular-conteudo {
    @apply sr-only focus:not-sr-only focus:fixed focus:top-[0.75rem] focus:left-[0.75rem] focus:z-[60] focus:rounded-controle focus:bg-marca focus:px-[1rem] focus:py-[0.5rem] focus:font-bold focus:text-tinta;
}
/* #endregion */
</style>
