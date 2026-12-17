<script setup lang="ts">
import { computed, ref } from 'vue'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import { openChordDefinitions } from '../acordes.dados'

// #region Estado

const chavesAbertos = Object.keys(openChordDefinitions)
const acordeSelecionado = ref<string>(chavesAbertos[0]!)

/** Definição do acorde aberto selecionado. */
const definicao = computed(() => openChordDefinitions[acordeSelecionado.value])

/** Nome curto do acorde (antes do travessão) para o botão. */
const nomeCurto = (chave: string) => openChordDefinitions[chave]?.name.split(' — ')[0]

// #endregion
</script>

<template>
    <section class="acordes-abertos">
        <!-- #region Cabeçalho -->
        <div class="acordes-abertos__cabecalho">
            <span class="acordes-abertos__barra" aria-hidden="true"></span>
            <h2 class="acordes-abertos__titulo">Acordes Abertos — O Ponto de Partida</h2>
        </div>
        <p class="acordes-abertos__intro">
            Antes do sistema CAGED, todo guitarrista aprende os acordes abertos. São os shapes mais fáceis e soam
            incríveis porque usam as cordas soltas como ressonância natural.
        </p>
        <!-- #endregion -->

        <!-- #region Seletores -->
        <div class="seletor-abertos" role="group" aria-label="Acordes abertos">
            <button
                v-for="chave in chavesAbertos"
                :key="chave"
                type="button"
                class="seletor-abertos__botao"
                :class="{ 'seletor-abertos__botao--ativo': acordeSelecionado === chave }"
                :aria-pressed="acordeSelecionado === chave"
                @click="acordeSelecionado = chave"
            >
                {{ nomeCurto(chave) }}
            </button>
        </div>
        <!-- #endregion -->

        <!-- #region Cartão do acorde -->
        <div v-if="definicao" class="cartao-aberto">
            <div class="cartao-aberto__brilho" aria-hidden="true"></div>
            <div class="cartao-aberto__conteudo">
                <h3 class="cartao-aberto__nome">{{ definicao.name }}</h3>
                <p class="cartao-aberto__descricao">{{ definicao.desc }}</p>
                <p class="cartao-aberto__dica">💡 {{ definicao.tip }}</p>
                <BracoGuitarra :active-notes="definicao.notes" :frets="5" :interactive-notes="true" />
                <p class="cartao-aberto__legenda">
                    🟣 Tônica | 🔵 Terça | ⚫ Quinta — Clique nas notas para ouvir cada uma!
                </p>
            </div>
        </div>
        <!-- #endregion -->
    </section>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Cabeçalho da seção */
.acordes-abertos {
    @apply mb-14;
}
.acordes-abertos__cabecalho {
    @apply mb-2 flex items-center gap-3;
}
.acordes-abertos__barra {
    @apply block h-8 w-1.5 rounded-full bg-green-500;
}
.acordes-abertos__titulo {
    @apply text-xl font-bold text-zinc-100;
}
.acordes-abertos__intro {
    @apply mb-6 ml-5 text-sm text-zinc-400;
}
/* #endregion */

/* #region Botões de seleção */
.seletor-abertos {
    @apply mb-6 flex flex-wrap gap-2;
}
.seletor-abertos__botao {
    @apply rounded-xl border border-zinc-700 px-4 py-2 text-sm font-bold text-zinc-400 transition-all hover:border-zinc-500 hover:text-white;
}
.seletor-abertos__botao--ativo,
.seletor-abertos__botao--ativo:hover {
    @apply border-green-500 bg-green-500/20 text-green-400 shadow-[0_0_12px_rgba(34,197,94,0.3)];
}
/* #endregion */

/* #region Cartão do acorde selecionado */
.cartao-aberto {
    @apply relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6;
}
.cartao-aberto__brilho {
    @apply pointer-events-none absolute -top-32 -right-32 h-64 w-64 rounded-full bg-green-500/10 blur-3xl;
}
.cartao-aberto__conteudo {
    @apply relative z-10;
}
.cartao-aberto__nome {
    @apply mb-1 text-lg font-black;
}
.cartao-aberto__descricao {
    @apply mb-1 border-l-2 border-green-500 pl-3 text-sm text-zinc-400;
}
.cartao-aberto__dica {
    @apply mb-5 pl-3 text-xs text-zinc-500 italic;
}
.cartao-aberto__legenda {
    @apply mt-4 text-xs text-zinc-500;
}
/* #endregion */
</style>
