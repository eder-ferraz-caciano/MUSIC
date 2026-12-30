<script setup lang="ts">
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { chordDefinitions } from '../acordes.dados'

const { notar } = usePreferencias()

// #region Propriedades e eventos

defineProps<{ selecionado: string }>()
defineEmits<{ selecionar: [chave: string] }>()

// #endregion
</script>

<template>
    <nav class="biblioteca-caged" aria-label="Biblioteca CAGED">
        <p class="biblioteca-caged__titulo">Biblioteca CAGED</p>
        <div class="biblioteca-caged__lista" role="group" aria-label="Acordes CAGED">
            <button
                v-for="(dados, chave) in chordDefinitions"
                :key="chave"
                type="button"
                class="biblioteca-caged__item"
                :class="{ 'biblioteca-caged__item--ativo': selecionado === chave }"
                :aria-pressed="selecionado === chave"
                @click="$emit('selecionar', String(chave))"
            >
                {{ notar(dados.name) }}
            </button>
        </div>
    </nav>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Celular: faixa de chips rolável; desktop: lista lateral */
.biblioteca-caged {
    @apply flex min-w-0 flex-col gap-2 lg:self-start lg:rounded-cartao lg:border lg:border-borda lg:bg-superficie-1 lg:p-3;
}
.biblioteca-caged__titulo {
    @apply text-sobretitulo text-texto-3 uppercase lg:px-2 lg:pt-1;
}
.biblioteca-caged__lista {
    @apply scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:scrollbar-fina lg:mx-0 lg:max-h-[65vh] lg:flex-col lg:gap-1 lg:overflow-x-visible lg:overflow-y-auto lg:px-0;
}
/* #endregion */

/* #region Itens (acorde) */
.biblioteca-caged__item {
    @apply transicao h-10 shrink-0 rounded-full border border-borda bg-superficie-2 px-4 text-legenda font-semibold whitespace-nowrap text-texto-2 hover:border-borda-forte hover:text-texto lg:h-auto lg:rounded-controle lg:border-transparent lg:bg-transparent lg:px-3 lg:py-2.5 lg:text-left lg:whitespace-normal lg:hover:bg-superficie-2;
}
.biblioteca-caged__item--ativo,
.biblioteca-caged__item--ativo:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara lg:border-marca/40 lg:bg-marca/15;
}

/* Letra muito ampliada no celular: o nome cabe inteiro na faixa */
@media (width < 19rem) {
    .biblioteca-caged__item {
        @apply h-auto max-w-[calc(100vw-2rem)] rounded-controle py-1 whitespace-normal;
    }
}
/* #endregion */
</style>
