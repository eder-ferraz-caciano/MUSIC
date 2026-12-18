<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'
import { chaveBusca, parseListaNotas } from '../../../compartilhado/teoria'
import { estiloMatiz } from '../../../compartilhado/tema/matizes'
import FiltroCategorias from '../../../componentes/FiltroCategorias.vue'
import { chordDictionary, CATEGORY_META, type ChordCategory, type DictChord } from '../dados/acordes'
import { acordesComNotas } from '../dicionario.acordes'
import GradeAcordes from './GradeAcordes.vue'
import PainelAcordeSelecionado from './PainelAcordeSelecionado.vue'

// #region Filtro por categoria e busca textual

const categoria = ref<ChordCategory | 'todas'>('todas')
const busca = ref('')

/** Notas buscadas, quando o texto é uma lista ("C E G", "c,e,g"). */
const notasBuscadas = computed(() => parseListaNotas(busca.value))

/** Acordes que passam na categoria e na busca (por notas, ou por nome/nome completo/id). */
const filtrados = computed<DictChord[]>(() => {
    const q = chaveBusca(busca.value)
    const base = notasBuscadas.value ? acordesComNotas(chordDictionary, notasBuscadas.value) : chordDictionary
    return base.filter((c) => {
        if (categoria.value !== 'todas' && c.category !== categoria.value) return false
        if (!q || notasBuscadas.value) return true
        // Chave normaliza # ↔ ♯, b ↔ ♭ e enarmônicos (Gb = F♯) dos dois lados
        return [c.name, c.fullName, c.id].some((t) => chaveBusca(t).includes(q))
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
    <section class="aba-conteudo" aria-label="Acordes">
        <!-- #region Busca e contagem -->
        <div class="controles">
            <label class="busca">
                <span class="sr-only">Buscar acorde</span>
                <Search class="busca__icone" aria-hidden="true" />
                <input
                    v-model="busca"
                    type="search"
                    placeholder="Buscar acorde (ex: Cmaj7, Hendrix, C E G…)"
                    aria-describedby="busca-dica"
                    class="busca__campo"
                />
            </label>
            <div class="controles__contagem" aria-live="polite">
                {{ filtrados.length }} acorde{{ filtrados.length === 1 ? '' : 's' }}
            </div>
            <p id="busca-dica" class="controles__dica">
                {{
                    notasBuscadas
                        ? `Acordes que contêm ${notasBuscadas.join(' ')}`
                        : 'Busque por nome (Cmaj7) ou por notas (C E G)'
                }}
            </p>
        </div>
        <!-- #endregion -->

        <FiltroCategorias
            v-model="categoria"
            :categorias="CATEGORY_META"
            rotulo-todas="Todos"
            rotulo-grupo="Categorias de acordes"
        />

        <!-- #region Resultado: agrupado, filtrado ou vazio -->
        <div v-if="grupos && grupos.length > 0" class="grupos">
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

        <GradeAcordes v-else-if="!grupos && filtrados.length > 0" :acordes="filtrados" />

        <EstadoVazio
            v-else
            :icone="Search"
            titulo="Nenhum acorde encontrado"
            texto="Tente outro termo, como um nome (Am7), um apelido (Hendrix) ou escolha outra categoria."
        />
        <!-- #endregion -->

        <PainelAcordeSelecionado />
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Contêiner da aba */
.aba-conteudo {
    @apply flex flex-col gap-6;
}
/* #endregion */

/* #region Busca */
.controles {
    @apply flex flex-wrap items-center gap-3;
}
.controles__dica {
    @apply w-full text-legenda text-texto-3;
}
.controles__contagem {
    @apply text-legenda text-texto-3 tabular-nums;
}
.busca {
    @apply relative max-w-md min-w-[200px] flex-1;
}
.busca__icone {
    @apply pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-texto-3;
}
.busca__campo {
    @apply transicao h-10 w-full rounded-controle border border-borda bg-superficie-1 pr-4 pl-10 text-sm text-texto placeholder:text-texto-3 focus:border-marca focus:outline-none;
}
/* #endregion */

/* #region Grupos por categoria (matiz só na marca lateral) */
.grupos {
    @apply flex flex-col gap-10;
}
.grupo__cabecalho {
    @apply mb-1 flex items-center gap-3;
}
.grupo__marca {
    @apply block h-5 w-1 rounded-full;
    background-color: var(--matiz-500);
}
.grupo__titulo {
    @apply text-titulo text-texto;
}
.grupo__contagem {
    @apply text-legenda text-texto-3 tabular-nums;
}
.grupo__resumo {
    @apply mb-4 pl-4 text-legenda text-texto-3;
}
.grupo__grade {
    @apply pl-4;
}
/* #endregion */
</style>
