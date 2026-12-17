<script setup lang="ts" generic="Chave extends string">
import { computed } from 'vue'
import { estiloMatiz, type Matiz } from '../compartilhado/tema/matizes'

// #region Propriedades: categorias com rótulo e matiz; v-model é a chave ativa ou 'todas'

const props = defineProps<{
    categorias: Record<Chave, { label: string; matiz: Matiz }>
    rotuloTodas: string
    rotuloGrupo: string
}>()

const ativa = defineModel<Chave | 'todas'>({ required: true })

/** Lista ordenada de categorias com a chave tipada. */
const itens = computed(() =>
    (Object.keys(props.categorias) as Chave[]).map((chave) => ({ chave, ...props.categorias[chave] })),
)

// #endregion
</script>

<template>
    <div class="filtro" role="group" :aria-label="rotuloGrupo">
        <button
            type="button"
            class="pilula"
            :class="{ 'pilula--ativa': ativa === 'todas' }"
            :style="estiloMatiz('purple')"
            :aria-pressed="ativa === 'todas'"
            @click="ativa = 'todas'"
        >
            {{ rotuloTodas }}
        </button>
        <button
            v-for="{ chave, label, matiz } in itens"
            :key="chave"
            type="button"
            class="pilula"
            :class="{ 'pilula--ativa': ativa === chave }"
            :style="estiloMatiz(matiz)"
            :aria-pressed="ativa === chave"
            @click="ativa = chave"
        >
            {{ label }}
        </button>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Faixa de pílulas: rolagem horizontal no celular, quebra no desktop */
.filtro {
    @apply scrollbar-none -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0;
}
/* #endregion */

/* #region Pílula de categoria */
.pilula {
    @apply shrink-0 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-bold whitespace-nowrap text-zinc-400 transition-all hover:border-zinc-600 hover:text-white sm:px-4;
}

/* Ativa: fundo translúcido e borda no matiz da categoria */
.pilula--ativa,
.pilula--ativa:hover {
    border-color: var(--matiz-500);
    background-color: color-mix(in oklab, var(--matiz-500) 20%, transparent);
    color: var(--matiz-300);
}
/* #endregion */
</style>
