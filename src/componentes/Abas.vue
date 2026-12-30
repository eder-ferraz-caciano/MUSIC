<script setup lang="ts" generic="Id extends string">
import type { Component } from 'vue'
import { navegarGrupoRadio } from '../compartilhado/navegacao-setas'

// #region Abas em pílula (v-model = id da aba ativa)
defineProps<{ itens: readonly { id: Id; rotulo: string; icone?: Component }[]; rotuloGrupo: string }>()
const ativa = defineModel<Id>({ required: true })
// #endregion
</script>

<template>
    <div class="abas" role="tablist" :aria-label="rotuloGrupo" @keydown="navegarGrupoRadio">
        <button
            v-for="item in itens"
            :key="item.id"
            type="button"
            role="tab"
            class="abas__aba"
            :class="{ 'abas__aba--ativa': ativa === item.id }"
            :aria-selected="ativa === item.id"
            :tabindex="ativa === item.id ? 0 : -1"
            @click="ativa = item.id"
        >
            <component :is="item.icone" v-if="item.icone" class="abas__icone" aria-hidden="true" />
            <span>{{ item.rotulo }}</span>
        </button>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Trilho e abas */
.abas {
    @apply inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full border border-borda bg-superficie-1 p-1;
}
.abas__icone {
    @apply h-3.5 w-3.5;
}
.abas__aba {
    @apply transicao flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-legenda font-semibold text-texto-2 hover:text-texto;
}
.abas__aba--ativa,
.abas__aba--ativa:hover {
    /* neutro: o laranja fica só para a ação principal da tela */
    @apply bg-superficie-3 text-texto ring-1 ring-borda;
}
/* Celular: só o texto, para as abas caberem na tela */
@media (width < 30rem) {
    .abas__aba {
        @apply px-3;
    }
    .abas__icone {
        @apply hidden;
    }
}
/* Telas de 320 px: quatro abas ainda cabem */
@media (width < 22rem) {
    .abas {
        @apply gap-0;
    }
    .abas__aba {
        @apply px-2;
    }
}
/* #endregion */
</style>
