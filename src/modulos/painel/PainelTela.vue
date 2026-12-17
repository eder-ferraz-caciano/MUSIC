<script setup lang="ts">
import { BookOpen, CheckCircle, PlayCircle } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import MenuTopo from '../../componentes/MenuTopo.vue'
import { LICOES, useProgressStore, type IdLicao } from '../../compartilhado/progresso.estado'
import { CATEGORY_META, chordDictionary } from '../dicionario/dados/acordes'
import { CATEGORY_META as CATEGORIAS_PROGRESSAO, progressions } from '../dicionario/dados/progressoes'

// #region Estado (a guarda de rota já garante que há nome salvo)

const store = useProgressStore()
const router = useRouter()

// #endregion

// #region Trilha de lições

interface Modulo {
    id: IdLicao
    titulo: string
    descricao: string
    rota: string
}

const MODULOS: readonly Modulo[] = [
    { id: 'intro', titulo: 'Introdução', descricao: 'O Básico do Instrumento e Teoria', rota: '/licoes/introducao' },
    { id: 'chords', titulo: 'Formação de Acordes', descricao: 'Acordes Básicos e Avançados', rota: '/licoes/acordes' },
    { id: 'scales', titulo: 'Escalas Musicais', descricao: 'Mapeando o braço da Guitarra', rota: '/licoes/escalas' },
]

// #endregion

// #region Números do dicionário, calculados dos dados (antes eram fixos no texto)

const totalAcordes = chordDictionary.length
const totalCategoriasAcordes = Object.keys(CATEGORY_META).length
const totalProgressoes = progressions.length
const totalCategoriasProgressoes = Object.keys(CATEGORIAS_PROGRESSAO).length

// #endregion
</script>

<template>
    <div class="tela-painel">
        <MenuTopo />

        <main class="painel">
            <!-- #region Trilha -->
            <div class="painel__cabecalho">
                <h2 class="painel__titulo">Sua Trilha de Aprendizado</h2>
                <p class="painel__progresso" aria-live="polite">
                    {{ store.totalConcluidas }} de {{ LICOES.length }} módulos concluídos
                </p>
            </div>

            <div class="grade-modulos">
                <article v-for="m in MODULOS" :key="m.id" class="cartao-modulo">
                    <div v-if="store.isLessonComplete(m.id)" class="cartao-modulo__concluido">
                        <CheckCircle class="cartao-modulo__icone-concluido" aria-hidden="true" />
                        <span>Concluído</span>
                    </div>

                    <div class="cartao-modulo__corpo">
                        <h3 class="cartao-modulo__titulo">{{ m.titulo }}</h3>
                        <p class="cartao-modulo__descricao">{{ m.descricao }}</p>

                        <button type="button" class="cartao-modulo__acao" @click="router.push(m.rota)">
                            {{ store.isLessonComplete(m.id) ? 'Revisar Módulo' : 'Iniciar Módulo' }}
                            <PlayCircle class="cartao-modulo__icone-acao" aria-hidden="true" />
                        </button>
                    </div>
                </article>
            </div>
            <!-- #endregion -->

            <!-- #region Referência: atalho para o dicionário -->
            <h2 class="painel__titulo painel__titulo--secao">Referência</h2>
            <div class="grade-referencia">
                <button type="button" class="cartao-dicionario" @click="router.push('/dicionario')">
                    <div class="cartao-dicionario__brilho" aria-hidden="true"></div>
                    <div class="cartao-dicionario__conteudo">
                        <div class="cartao-dicionario__cabecalho">
                            <div class="cartao-dicionario__selo">
                                <BookOpen class="cartao-dicionario__icone" aria-hidden="true" />
                            </div>
                            <div>
                                <h3 class="cartao-dicionario__titulo">Dicionário de Acordes</h3>
                                <p class="cartao-dicionario__subtitulo">Consulte a qualquer momento</p>
                            </div>
                        </div>
                        <p class="cartao-dicionario__texto">
                            {{ totalAcordes }} acordes em {{ totalCategoriasAcordes }} categorias (tríades, slash,
                            power, 7ª, jazz, dissonantes) e {{ totalProgressoes }} progressões em
                            {{ totalCategoriasProgressoes }} categorias — pop, blues, jazz, brasileira, funk, modal,
                            reggae e mais.
                        </p>
                        <span class="cartao-dicionario__acao">
                            Abrir Dicionário
                            <PlayCircle class="cartao-modulo__icone-acao" aria-hidden="true" />
                        </span>
                    </div>
                </button>
            </div>
            <!-- #endregion -->
        </main>
    </div>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Tela e cabeçalho */
.tela-painel {
    @apply relative min-h-screen bg-zinc-950 font-sans text-zinc-50;
}
.painel {
    @apply mx-auto w-[85%] px-4 py-12 sm:px-0;
}
.painel__cabecalho {
    @apply mb-8 flex flex-wrap items-baseline justify-between gap-2;
}
.painel__titulo {
    @apply text-2xl font-bold text-zinc-200;
}
.painel__titulo--secao {
    @apply mt-16 mb-8;
}
/* Contador "x de 3 módulos concluídos" */
.painel__progresso {
    @apply text-sm text-zinc-400;
}
/* #endregion */

/* #region Cartões de módulo (3 colunas no desktop, sem cartão órfão) */
.grade-modulos {
    @apply grid gap-6 md:grid-cols-2 lg:grid-cols-3;
}
.cartao-modulo {
    @apply relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition-all duration-300 hover:border-purple-500/50 hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.2)];
}
.cartao-modulo__concluido {
    @apply absolute top-4 right-4 flex items-center gap-1 rounded-full bg-green-400/10 px-3 py-1 text-sm font-medium text-green-400;
}
.cartao-modulo__icone-concluido {
    @apply h-4 w-4;
}
.cartao-modulo__corpo {
    @apply mt-4;
}
.cartao-modulo__titulo {
    @apply text-xl font-bold text-zinc-100 transition-colors;
}
.cartao-modulo__descricao {
    @apply mt-2 min-h-12 text-zinc-400;
}
.cartao-modulo__acao {
    @apply mt-6 flex items-center gap-2 text-sm font-semibold text-zinc-300 transition-all hover:text-white;
}
.cartao-modulo__icone-acao {
    @apply h-5 w-5 text-purple-500;
}
/* Destaque do título ao passar o mouse no cartão */
.cartao-modulo:hover .cartao-modulo__titulo {
    @apply text-purple-400;
}
/* #endregion */

/* #region Cartão do dicionário */
.grade-referencia {
    @apply grid gap-6 md:grid-cols-2;
}
.cartao-dicionario {
    @apply relative cursor-pointer overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/10 via-zinc-900 to-zinc-900 p-6 text-left transition-all duration-300 hover:border-purple-500/70 hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.4)];
}
.cartao-dicionario__brilho {
    @apply pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl;
}
.cartao-dicionario__conteudo {
    @apply relative;
}
.cartao-dicionario__cabecalho {
    @apply mb-3 flex items-center gap-3;
}
.cartao-dicionario__selo {
    @apply flex h-12 w-12 items-center justify-center rounded-xl border border-purple-500/40 bg-purple-500/20;
}
.cartao-dicionario__icone {
    @apply h-6 w-6 text-purple-400;
}
.cartao-dicionario__titulo {
    @apply text-xl font-bold text-zinc-100 transition-colors;
}
.cartao-dicionario__subtitulo {
    @apply text-xs text-zinc-400;
}
.cartao-dicionario__texto {
    @apply mb-4 text-sm text-zinc-400;
}
.cartao-dicionario__acao {
    @apply flex items-center gap-2 text-sm font-semibold text-purple-400 transition-colors;
}
/* Destaque do título e da ação ao passar o mouse no cartão */
.cartao-dicionario:hover .cartao-dicionario__titulo {
    @apply text-purple-400;
}
.cartao-dicionario:hover .cartao-dicionario__acao {
    @apply text-purple-300;
}
/* #endregion */
</style>
