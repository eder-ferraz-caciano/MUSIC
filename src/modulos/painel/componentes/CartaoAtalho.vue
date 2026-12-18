<script setup lang="ts">
import type { Component } from 'vue'
import Cartao from '../../../componentes/Cartao.vue'

// #region Cartão de destaque do Painel: selo com ícone, textos e ações (slot)
defineProps<{ icone: Component; titulo: string; texto?: string }>()
// #endregion
</script>

<template>
    <Cartao variante="destaque">
        <div class="atalho">
            <div class="atalho__selo" aria-hidden="true">
                <component :is="icone" class="atalho__icone" />
            </div>
            <div class="atalho__textos">
                <h2 class="atalho__titulo">{{ titulo }}</h2>
                <p class="atalho__texto">
                    <slot name="texto">{{ texto }}</slot>
                </p>
            </div>
            <div class="atalho__acoes">
                <slot />
            </div>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Selo, textos e ações (empilham no celular) */
.atalho {
    @apply flex flex-col gap-4 sm:flex-row sm:items-center;
}
.atalho__selo {
    @apply flex h-12 w-12 shrink-0 items-center justify-center rounded-controle border border-marca/40 bg-marca/15;
}
.atalho__icone {
    @apply h-6 w-6 text-marca-clara;
}
.atalho__textos {
    @apply flex flex-1 flex-col gap-1;
}
.atalho__titulo {
    @apply text-titulo text-texto;
}
.atalho__texto {
    @apply text-corpo text-texto-2;
}
.atalho__acoes {
    @apply flex flex-wrap gap-2 sm:justify-end;
}
/* #endregion */
</style>
