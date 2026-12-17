<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useProgressStore } from '../../compartilhado/progresso.estado'

const roteador = useRouter()
const progresso = useProgressStore()

// #region Formulário de nome
const nome = ref(progresso.userName)

// Salva o nome e entra no dicionário
const entrar = () => {
    const nomeLimpo = nome.value.trim()
    if (!nomeLimpo) return
    progresso.setUserName(nomeLimpo)
    roteador.push('/dicionario')
}
// #endregion
</script>

<template>
    <div class="boas-vindas">
        <!-- #region Fundo decorativo -->
        <div class="boas-vindas__fundo" aria-hidden="true">
            <div class="boas-vindas__brilho boas-vindas__brilho--roxo"></div>
            <div class="boas-vindas__brilho boas-vindas__brilho--azul"></div>
        </div>
        <!-- #endregion -->

        <!-- #region Cartão de entrada -->
        <div class="boas-vindas__cartao">
            <div class="boas-vindas__cabecalho">
                <h1 class="boas-vindas__titulo">Master Strings</h1>
                <p class="boas-vindas__subtitulo">Entre na jornada para dominar o braço da sua guitarra.</p>
            </div>

            <form class="boas-vindas__form" @submit.prevent="entrar">
                <div>
                    <label for="boas-vindas-nome" class="boas-vindas__rotulo">Qual seu nome ou apelido?</label>
                    <input
                        id="boas-vindas-nome"
                        v-model="nome"
                        type="text"
                        placeholder="Ex: João Silva"
                        class="boas-vindas__campo"
                        autocomplete="nickname"
                        required
                    />
                </div>

                <button type="submit" class="boas-vindas__botao">
                    {{ progresso.userName ? 'Continuar Jornada' : 'Começar Agora' }}
                </button>
            </form>
        </div>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Tela e fundo */
.boas-vindas {
    @apply relative flex min-h-screen items-center justify-center overflow-hidden;
}
.boas-vindas__fundo {
    @apply absolute inset-0 z-0 bg-zinc-950;
}
.boas-vindas__brilho {
    @apply absolute h-96 w-96 rounded-full blur-[128px];
}
.boas-vindas__brilho--roxo {
    @apply top-1/4 left-1/4 bg-purple-600/20;
}
.boas-vindas__brilho--azul {
    @apply right-1/4 bottom-1/4 bg-blue-600/20;
}
/* #endregion */

/* #region Cartão e textos */
.boas-vindas__cartao {
    @apply z-10 w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/40 p-10 shadow-2xl backdrop-blur-xl;
}
.boas-vindas__cabecalho {
    @apply mb-10 text-center;
}
.boas-vindas__titulo {
    @apply mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-4xl font-black text-transparent;
}
.boas-vindas__subtitulo {
    @apply text-zinc-400;
}
/* #endregion */

/* #region Formulário */
.boas-vindas__form {
    @apply space-y-6;
}
.boas-vindas__rotulo {
    @apply mb-2 block text-sm font-medium text-zinc-300;
}
.boas-vindas__campo {
    @apply w-full rounded-xl border border-zinc-700/50 bg-zinc-950/50 px-4 py-3 text-zinc-100 transition-all duration-300 placeholder:text-zinc-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 focus:outline-none;
}
.boas-vindas__botao {
    @apply w-full transform rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 px-4 py-3 font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-purple-500/25;
}
/* #endregion */
</style>
