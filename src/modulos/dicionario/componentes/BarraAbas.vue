<script setup lang="ts">
import { BookOpen, ListMusic } from 'lucide-vue-next'
import type { Aba } from '../dicionario.tipos'

// #region Abas da tela (v-model = aba ativa)
const aba = defineModel<Aba>({ required: true })

const ABAS = [
    { id: 'acordes', rotulo: 'Acordes', icone: BookOpen },
    { id: 'progressoes', rotulo: 'Progressões', icone: ListMusic },
] as const
// #endregion
</script>

<template>
    <div class="barra-abas">
        <div class="barra-abas__conteudo">
            <div class="barra-abas__titulo">
                <BookOpen class="barra-abas__icone-titulo" aria-hidden="true" />
                Dicionário
            </div>
            <div class="abas" role="tablist" aria-label="Seções do dicionário">
                <button
                    v-for="a in ABAS"
                    :key="a.id"
                    type="button"
                    role="tab"
                    class="aba"
                    :class="{ 'aba--ativa': aba === a.id }"
                    :aria-selected="aba === a.id"
                    :aria-label="a.rotulo"
                    @click="aba = a.id"
                >
                    <component :is="a.icone" class="aba__icone" aria-hidden="true" />
                    <span class="aba__rotulo">{{ a.rotulo }}</span>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Barra fixa abaixo do menu */
.barra-abas {
    @apply sticky top-[61px] z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md;
}
.barra-abas__conteudo {
    @apply mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-8;
}
.barra-abas__titulo {
    @apply flex items-center gap-2 text-sm font-bold text-zinc-300;
}
.barra-abas__icone-titulo {
    @apply h-4 w-4 text-purple-400;
}
/* #endregion */

/* #region Seletor de abas em pílula */
.abas {
    @apply ml-auto flex gap-1 rounded-full border border-zinc-800 bg-zinc-900 p-1;
}
.aba {
    @apply flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold text-zinc-400 transition-all hover:text-white sm:px-5;
}
.aba--ativa,
.aba--ativa:hover {
    @apply bg-purple-500 text-white shadow-lg shadow-purple-500/30;
}
.aba__icone {
    @apply h-3.5 w-3.5;
}
.aba__rotulo {
    @apply hidden sm:inline;
}
/* #endregion */
</style>
