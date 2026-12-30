<script setup lang="ts">
import { computed, ref } from 'vue'
import FiltroCategorias from '../../../componentes/FiltroCategorias.vue'
import { CATEGORY_META, progressions, type ProgressionCategory } from '../dados/progressoes'
import CartaoProgressao from './CartaoProgressao.vue'

// #region Filtro por categoria
const categoria = ref<ProgressionCategory | 'todas'>('todas')

const filtradas = computed(() =>
    progressions.filter((p) => categoria.value === 'todas' || p.category === categoria.value),
)
// #endregion
</script>

<template>
    <section class="aba-conteudo" aria-label="Progressões">
        <FiltroCategorias
            v-model="categoria"
            :categorias="CATEGORY_META"
            rotulo-todas="Todas"
            rotulo-grupo="Categorias de progressões"
        />
        <div class="grade-progressoes">
            <CartaoProgressao v-for="p in filtradas" :key="p.id" :progressao="p" />
        </div>
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Layout da aba */
.aba-conteudo {
    @apply flex flex-col gap-6;
}
.grade-progressoes {
    @apply grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2;
}
/* #endregion */
</style>
