<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { parseListaNotas } from '../../../compartilhado/teoria'
import { estiloMatiz } from '../../../compartilhado/tema/matizes'
import FiltroCategorias from '../../../componentes/FiltroCategorias.vue'
import LegendaDiagrama from '../../../componentes/LegendaDiagrama.vue'
import { chordDictionary, CATEGORY_META, type ChordCategory, type DictChord } from '../dados/acordes'
import { acordesComNotas, buscarAcordesPorTexto } from '../dicionario.acordes'
import { useEstadoDicionario } from '../dicionario.estado'
import GradeAcordes from './GradeAcordes.vue'
import PainelAcordeSelecionado from './PainelAcordeSelecionado.vue'
import SumarioCategorias from './SumarioCategorias.vue'

// #region Esc fecha o painel do acorde e devolve o foco ao cartão escolhido
// Ouve na window: menus e diálogos (no document) tratam o Esc antes e marcam preventDefault
const { acordeSelecionado } = useEstadoDicionario()
const aoTeclar = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !acordeSelecionado.value) return
    const focoNoPainel = document.activeElement?.closest('.painel-acorde')
    const cartao = document.querySelector<HTMLElement>('.grade-acordes [aria-pressed="true"]')
    acordeSelecionado.value = null
    if (focoNoPainel) cartao?.focus()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar))
// #endregion

// #region Filtro por categoria e busca textual

const { rotulo, notar } = usePreferencias()
const categoria = ref<ChordCategory | 'todas'>('todas')
const busca = ref('')

/** Notas buscadas, quando o texto é uma lista ("C E G", "c,e,g"). */
const notasBuscadas = computed(() => parseListaNotas(busca.value))

/** Acordes que passam na categoria e na busca (por notas, ou por cifra/nome por extenso). */
const filtrados = computed<DictChord[]>(() => {
    const porNotas = notasBuscadas.value
    const base = porNotas
        ? acordesComNotas(chordDictionary, porNotas)
        : buscarAcordesPorTexto(chordDictionary, busca.value)
    return base.filter((c) => categoria.value === 'todas' || c.category === categoria.value)
})

/** Agrupamento por categoria, só quando "Todos" está ativo. */
/** Na busca, o grupo do acorde pedido (primeiro resultado) sobe para o alto. */
const temExato = (acordes: DictChord[]) =>
    filtrados.value.length < chordDictionary.length && acordes[0] === filtrados.value[0]
const grupos = computed(() => {
    if (categoria.value !== 'todas') return null
    return (Object.keys(CATEGORY_META) as ChordCategory[])
        .map((cat) => ({ cat, meta: CATEGORY_META[cat], acordes: filtrados.value.filter((c) => c.category === cat) }))
        .filter((g) => g.acordes.length > 0)
        .sort((a, b) => Number(temExato(b.acordes)) - Number(temExato(a.acordes)))
})

// #endregion
</script>

<template>
    <section class="aba-conteudo" aria-label="Acordes">
        <SumarioCategorias v-model="categoria" class="aba-conteudo__sumario" />
        <div class="aba-conteudo__principal">
            <!-- #region Busca e contagem -->
            <div class="controles">
                <label class="busca">
                    <span class="sr-only">Buscar acorde</span>
                    <Search class="busca__icone" aria-hidden="true" />
                    <input
                        v-model="busca"
                        type="search"
                        placeholder="Buscar acorde ou notas"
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
                            ? `Acordes que contêm ${notasBuscadas.map(rotulo).join(' ')}`
                            : notar('Busque por nome ({Cmaj7}) ou por notas ({C} {E} {G})')
                    }}
                </p>
            </div>
            <!-- #endregion -->

            <FiltroCategorias
                v-model="categoria"
                class="aba-conteudo__chips"
                :categorias="CATEGORY_META"
                rotulo-todas="Todos"
                rotulo-grupo="Categorias de acordes"
            />
            <LegendaDiagrama />

            <!-- #region Resultado: agrupado, filtrado ou vazio -->
            <div v-if="grupos && grupos.length > 0" class="grupos">
                <section v-for="g in grupos" :key="g.cat" class="grupo" :aria-labelledby="`grupo-${g.cat}`">
                    <div class="grupo__cabecalho">
                        <span class="grupo__marca" :style="estiloMatiz('orange')" aria-hidden="true"></span>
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
                cena="lupa"
                :icone="Search"
                titulo="Nenhum acorde encontrado"
                :texto="
                    notar('Tente outro termo, como um nome ({Am7}), um apelido (Hendrix) ou escolha outra categoria.')
                "
            />
            <!-- #endregion -->
        </div>
        <PainelAcordeSelecionado />
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Contêiner: sumário à esquerda no desktop, chips no celular */
.aba-conteudo {
    @apply grid gap-8 lg:grid-cols-[15rem_1fr];
}
.aba-conteudo__sumario {
    @apply hidden lg:flex;
}
.aba-conteudo__principal {
    @apply flex min-w-0 flex-col gap-6;
}
.aba-conteudo__chips {
    @apply lg:hidden;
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

/* #region Grupos por categoria (marca lateral na cor da marca, sem arco-íris) */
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
    @apply min-w-0 text-titulo wrap-anywhere text-texto;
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
