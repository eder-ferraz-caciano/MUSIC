<script setup lang="ts">
import { computed } from 'vue'
import { estiloMatiz } from '../../../compartilhado/tema/matizes'
import { CATEGORY_META, chordDictionary, type ChordCategory } from '../dados/acordes'

// #region Sumário lateral (desktop): categorias como índice de livro, com contagem
const ativa = defineModel<ChordCategory | 'todas'>({ required: true })
const itens = computed(() =>
    (Object.keys(CATEGORY_META) as ChordCategory[]).map((chave, i) => ({
        chave,
        numero: String(i + 1).padStart(2, '0'),
        ...CATEGORY_META[chave],
        total: chordDictionary.filter((c) => c.category === chave).length,
    })),
)
// #endregion
</script>

<template>
    <nav class="sumario" aria-label="Sumário de categorias">
        <p class="sumario__titulo">Sumário</p>
        <button
            type="button"
            class="sumario__item"
            :aria-current="ativa === 'todas' ? 'true' : undefined"
            @click="ativa = 'todas'"
        >
            <span class="sumario__numero">··</span>
            <span class="sumario__nome">Todos os acordes</span>
            <span class="sumario__total">{{ chordDictionary.length }}</span>
        </button>
        <button
            v-for="it in itens"
            :key="it.chave"
            type="button"
            class="sumario__item"
            :style="estiloMatiz(it.matiz)"
            :aria-current="ativa === it.chave ? 'true' : undefined"
            @click="ativa = it.chave"
        >
            <span class="sumario__numero">{{ it.numero }}</span>
            <span class="sumario__nome">{{ it.label }}</span>
            <span class="sumario__total">{{ it.total }}</span>
        </button>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Índice fixo ao rolar, linhas pontilhadas como num livro */
.sumario {
    @apply sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col overflow-y-auto border-l border-borda pl-1;
}
.sumario__titulo {
    @apply mb-2 pl-3 font-serifa text-lg text-marca-clara italic;
}
.sumario__item {
    @apply transicao -ml-px flex items-baseline gap-2 border-l-2 border-transparent py-1.5 pr-2 pl-3 text-left text-sm text-texto-2 hover:text-texto aria-[current]:border-(--matiz-500,var(--color-marca)) aria-[current]:text-texto;
}
.sumario__numero {
    @apply font-mono text-xs text-texto-3;
}
.sumario__nome {
    @apply flex-1 border-b border-dotted border-borda-forte pb-0.5;
}
.sumario__total {
    @apply font-mono text-xs text-texto-3 tabular-nums;
}
/* #endregion */
</style>
