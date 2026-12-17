<script setup lang="ts">
import { chordDefinitions } from '../acordes.dados'

// #region Propriedades e eventos

defineProps<{ selecionado: string }>()
defineEmits<{ selecionar: [chave: string] }>()

// #endregion
</script>

<template>
    <nav class="biblioteca-caged" aria-label="Biblioteca CAGED">
        <h3 class="biblioteca-caged__titulo">Biblioteca CAGED</h3>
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
                {{ dados.name }}
            </button>
        </div>
    </nav>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Barra lateral */
.biblioteca-caged {
    @apply rounded-2xl border border-zinc-800 bg-zinc-900 p-4 lg:col-span-1;
}
.biblioteca-caged__titulo {
    @apply mb-3 text-xs font-bold tracking-wide text-amber-500 uppercase;
}
.biblioteca-caged__lista {
    @apply flex max-h-[65vh] flex-col gap-1 overflow-y-auto pr-1;
}
/* #endregion */

/* #region Itens (acorde) */
.biblioteca-caged__item {
    @apply rounded-lg border border-transparent px-3 py-2.5 text-left text-xs font-bold text-zinc-500 transition-all hover:bg-zinc-800/50 hover:text-white;
}
.biblioteca-caged__item--ativo,
.biblioteca-caged__item--ativo:hover {
    @apply border-amber-500 bg-amber-500/10 text-amber-400;
}
/* #endregion */
</style>
