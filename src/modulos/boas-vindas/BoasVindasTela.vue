<script setup lang="ts">
import { Music } from 'lucide-vue-next'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Botao from '../../componentes/Botao.vue'
import { TAMANHO_MAX_NOME, normalizarNome, useProgressStore } from '../../compartilhado/progresso.estado'

const roteador = useRouter()
const progresso = useProgressStore()

// #region Formulário de nome
const nome = ref(progresso.userName)

// Salva o nome e entra no dicionário
const entrar = () => {
    const nomeLimpo = normalizarNome(nome.value)
    if (!nomeLimpo) return
    progresso.setUserName(nomeLimpo)
    roteador.push('/painel')
}
// #endregion
</script>

<template>
    <main class="boas-vindas">
        <!-- #region Marca e título -->
        <div class="boas-vindas__heroi">
            <div class="boas-vindas__marca" aria-hidden="true">
                <Music class="boas-vindas__icone" />
            </div>
            <h1 class="boas-vindas__titulo">Master Strings</h1>
            <p class="boas-vindas__subtitulo">Entre na jornada para dominar o braço da sua guitarra.</p>
        </div>
        <!-- #endregion -->

        <!-- #region Formulário de entrada -->
        <form class="boas-vindas__painel" @submit.prevent="entrar">
            <div class="boas-vindas__grupo">
                <label for="boas-vindas-nome" class="boas-vindas__rotulo">Qual seu nome ou apelido?</label>
                <input
                    id="boas-vindas-nome"
                    v-model="nome"
                    type="text"
                    placeholder="Ex: João Silva"
                    class="boas-vindas__campo"
                    autocomplete="nickname"
                    :maxlength="TAMANHO_MAX_NOME"
                    required
                />
            </div>

            <Botao tipo="submit" variante="primario" class="boas-vindas__botao">
                {{ progresso.userName ? 'Continuar jornada' : 'Começar agora' }}
            </Botao>
        </form>
        <!-- #endregion -->
    </main>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Tela (fundo vem da luz de palco do body) */
.boas-vindas {
    @apply flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12;
}
/* #endregion */

/* #region Marca e textos */
.boas-vindas__heroi {
    @apply flex max-w-md flex-col items-center gap-3 text-center;
}
.boas-vindas__marca {
    @apply mb-2 flex h-14 w-14 items-center justify-center rounded-cartao fundo-marca shadow-marca;
}
.boas-vindas__icone {
    @apply h-7 w-7 text-white;
}
.boas-vindas__titulo {
    @apply text-display text-texto;
}
.boas-vindas__subtitulo {
    @apply text-corpo text-texto-2;
}
/* #endregion */

/* #region Painel do formulário */
.boas-vindas__painel {
    @apply flex w-full max-w-md flex-col gap-6 rounded-painel border border-borda bg-superficie-1 p-6 shadow-elevada sm:p-8;
}
.boas-vindas__grupo {
    @apply flex flex-col gap-2;
}
.boas-vindas__rotulo {
    @apply text-sm font-medium text-texto-2;
}
.boas-vindas__campo {
    @apply transicao h-11 w-full rounded-controle border border-borda bg-superficie-2 px-4 text-texto placeholder:text-texto-3 hover:border-borda-forte focus:border-marca focus:ring-2 focus:ring-marca/40 focus:outline-none;
}
.boas-vindas__botao {
    @apply h-11 w-full;
}
/* #endregion */
</style>
