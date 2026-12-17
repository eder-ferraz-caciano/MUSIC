<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import { estiloMatiz } from '../../../compartilhado/tema/matizes'
import FiltroCategorias from '../../../componentes/FiltroCategorias.vue'
import { chordDictionary, CATEGORY_META, type ChordCategory, type DictChord } from '../dados/acordes'
import GradeAcordes from './GradeAcordes.vue'
import PainelAcordeSelecionado from './PainelAcordeSelecionado.vue'

// #region Filtro por categoria e busca textual

const categoria = ref<ChordCategory | 'todas'>('todas')
const busca = ref('')

/** Acordes que passam no filtro de categoria e na busca (nome, nome completo ou id). */
const filtrados = computed<DictChord[]>(() => {
    const q = busca.value.trim().toLowerCase()
    return chordDictionary.filter((c) => {
        if (categoria.value !== 'todas' && c.category !== categoria.value) return false
        if (!q) return true
        return [c.name, c.fullName, c.id].some((t) => t.toLowerCase().includes(q))
    })
})

/** Agrupamento por categoria, só quando "Todos" está ativo. */
const grupos = computed(() => {
    if (categoria.value !== 'todas') return null
    return (Object.keys(CATEGORY_META) as ChordCategory[])
        .map((cat) => ({ cat, meta: CATEGORY_META[cat], acordes: filtrados.value.filter((c) => c.category === cat) }))
        .filter((g) => g.acordes.length > 0)
})

// #endregion
</script>

<template>
    <main class="aba-conteudo">
        <!-- #region Busca e contagem -->
        <div class="controles">
            <label class="busca">
                <span class="sr-only">Buscar acorde</span>
                <Search class="busca__icone" aria-hidden="true" />
                <input
                    v-model="busca"
                    type="search"
                    placeholder="Buscar acorde (ex: Cmaj7, Hendrix, sus…)"
                    class="busca__campo"
                />
            </label>
            <div class="controles__contagem" aria-live="polite">
                {{ filtrados.length }} acorde{{ filtrados.length === 1 ? '' : 's' }}
            </div>
        </div>
        <!-- #endregion -->

        <FiltroCategorias
            v-model="categoria"
            :categorias="CATEGORY_META"
            rotulo-todas="Todos"
            rotulo-grupo="Categorias de acordes"
        />

        <!-- #region Resultado: agrupado, filtrado ou vazio -->
        <div v-if="grupos" class="grupos">
            <section v-for="g in grupos" :key="g.cat" class="grupo" :aria-labelledby="`grupo-${g.cat}`">
                <div class="grupo__cabecalho">
                    <span class="grupo__marca" :style="estiloMatiz(g.meta.matiz)" aria-hidden="true"></span>
                    <h2 :id="`grupo-${g.cat}`" class="grupo__titulo">{{ g.meta.label }}</h2>
                    <span class="grupo__contagem">{{ g.acordes.length }}</span>
                </div>
                <p class="grupo__resumo">{{ g.meta.blurb }}</p>
                <GradeAcordes :acordes="g.acordes" class="grupo__grade" />
            </section>
        </div>

        <GradeAcordes v-else-if="filtrados.length > 0" :acordes="filtrados" />

        <div v-else class="vazio">Nenhum acorde encontrado.</div>
        <!-- #endregion -->

        <PainelAcordeSelecionado />
    </main>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Contêiner da aba */
.aba-conteudo {
    @apply mx-auto max-w-[1600px] px-4 py-6 sm:px-8;
}
/* #endregion */

/* #region Busca */
.controles {
    @apply mb-6 flex flex-wrap items-center gap-3;
}
.controles__contagem {
    @apply text-xs text-zinc-500;
}
.busca {
    @apply relative max-w-md min-w-[200px] flex-1;
}
.busca__icone {
    @apply absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500;
}
.busca__campo {
    @apply w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pr-4 pl-10 text-sm text-zinc-200 placeholder:text-zinc-500 focus:border-purple-500/60 focus:outline-none;
}
/* #endregion */

/* #region Grupos por categoria */
.grupos {
    @apply space-y-10;
}
.grupo__cabecalho {
    @apply mb-1 flex items-baseline gap-3;
}
.grupo__marca {
    @apply block h-6 w-1.5 rounded-full;
    background-color: var(--matiz-500);
}
.grupo__titulo {
    @apply text-lg font-black text-zinc-100;
}
.grupo__contagem {
    @apply text-xs text-zinc-500;
}
.grupo__resumo {
    @apply mb-4 pl-5 text-xs text-zinc-500 italic;
}
.grupo__grade {
    @apply pl-5;
}
/* #endregion */

.vazio {
    @apply py-20 text-center text-zinc-500;
}
</style>
