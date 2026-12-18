<script setup lang="ts">
import { Activity, BookOpen, CheckCircle, Circle, Dumbbell, Gauge, PlayCircle, Target } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Botao from '../../componentes/Botao.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Cartao from '../../componentes/Cartao.vue'
import Pagina from '../../componentes/Pagina.vue'
import CartaoAtalho from './componentes/CartaoAtalho.vue'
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

// Próximo módulo = primeiro ainda não concluído
const idProximo = computed<IdLicao | undefined>(() => MODULOS.find((m) => !store.isLessonComplete(m.id))?.id)

type Situacao = 'concluido' | 'proximo' | 'pendente'

const situacao = (id: IdLicao): Situacao =>
    store.isLessonComplete(id) ? 'concluido' : id === idProximo.value ? 'proximo' : 'pendente'

const ROTULO_SITUACAO: Record<Situacao, string> = {
    concluido: 'Concluído',
    proximo: 'Próximo',
    pendente: 'Não iniciado',
}

const ROTULO_ACAO: Record<Situacao, string> = {
    concluido: 'Revisar',
    proximo: 'Começar',
    pendente: 'Iniciar',
}

// Número do módulo com dois dígitos ("01")
const numero = (indice: number): string => String(indice + 1).padStart(2, '0')

// Percentual concluído para a barra de progresso
const percentual = computed(() => Math.round((store.totalConcluidas / LICOES.length) * 100))

// #endregion

// #region Atalhos do módulo Praticar

const FERRAMENTAS_PRATICA = [
    { rotulo: 'Treino de notas e ouvido', rota: '/praticar/treino', icone: Target },
    { rotulo: 'Afinador', rota: '/praticar/afinador', icone: Gauge },
    { rotulo: 'Metrônomo', rota: '/praticar/metronomo', icone: Activity },
] as const

// #endregion

// #region Números do dicionário, calculados dos dados

const totalAcordes = chordDictionary.length
const totalCategoriasAcordes = Object.keys(CATEGORY_META).length
const totalProgressoes = progressions.length
const totalCategoriasProgressoes = Object.keys(CATEGORIAS_PROGRESSAO).length

// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <!-- #region Cabeçalho e progresso -->
        <CabecalhoPagina
            :sobretitulo="`Olá, ${store.userName}`"
            titulo="Sua trilha"
            descricao="Siga os módulos em ordem ou revise o que já aprendeu."
        />

        <section class="progresso" aria-label="Progresso da trilha">
            <p class="progresso__texto" aria-live="polite">
                {{ store.totalConcluidas }} de {{ LICOES.length }} módulos concluídos
            </p>
            <div
                class="progresso__trilho"
                role="progressbar"
                aria-label="Módulos concluídos"
                :aria-valuenow="store.totalConcluidas"
                aria-valuemin="0"
                :aria-valuemax="LICOES.length"
            >
                <div class="progresso__barra" :style="{ width: `${percentual}%` }"></div>
            </div>
        </section>
        <!-- #endregion -->

        <!-- #region Módulos -->
        <div class="grade-modulos">
            <Cartao v-for="(m, i) in MODULOS" :key="m.id" tag="article" variante="interativo">
                <div class="modulo__topo">
                    <span class="modulo__numero" aria-hidden="true">{{ numero(i) }}</span>
                    <span class="modulo__situacao" :class="`modulo__situacao--${situacao(m.id)}`">
                        <CheckCircle v-if="situacao(m.id) === 'concluido'" class="modulo__icone" aria-hidden="true" />
                        <Circle v-else class="modulo__icone" aria-hidden="true" />
                        {{ ROTULO_SITUACAO[situacao(m.id)] }}
                    </span>
                </div>
                <div class="modulo__textos">
                    <h2 class="modulo__titulo">{{ m.titulo }}</h2>
                    <p class="modulo__descricao">{{ m.descricao }}</p>
                </div>
                <!-- Único botão real do cartão -->
                <Botao
                    class="modulo__acao"
                    :variante="situacao(m.id) === 'proximo' ? 'primario' : 'secundario'"
                    :aria-label="`${ROTULO_ACAO[situacao(m.id)]} ${m.titulo}`"
                    @click="router.push(m.rota)"
                >
                    <PlayCircle aria-hidden="true" />
                    {{ ROTULO_ACAO[situacao(m.id)] }}
                </Botao>
            </Cartao>
        </div>
        <!-- #endregion -->

        <!-- #region Praticar: atalhos para as ferramentas -->
        <CartaoAtalho
            :icone="Dumbbell"
            titulo="Praticar"
            texto="Treine notas e ouvido, afine o instrumento e toque no tempo."
        >
            <Botao
                v-for="(f, i) in FERRAMENTAS_PRATICA"
                :key="f.rota"
                :variante="i === 0 ? 'primario' : 'secundario'"
                @click="router.push(f.rota)"
            >
                <component :is="f.icone" aria-hidden="true" />
                {{ f.rotulo }}
            </Botao>
        </CartaoAtalho>
        <!-- #endregion -->

        <!-- #region Referência: atalho para o dicionário -->
        <CartaoAtalho :icone="BookOpen" titulo="Dicionário de acordes">
            <template #texto>
                {{ totalAcordes }} acordes em {{ totalCategoriasAcordes }} categorias e
                {{ totalProgressoes }} progressões em {{ totalCategoriasProgressoes }} categorias — pop, blues, jazz,
                brasileira, funk, modal, reggae e mais.
            </template>
            <Botao variante="primario" @click="router.push('/dicionario')">
                <BookOpen aria-hidden="true" />
                Abrir dicionário
            </Botao>
        </CartaoAtalho>
        <!-- #endregion -->
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Progresso */
.progresso {
    @apply flex flex-col gap-2;
}
.progresso__texto {
    @apply text-legenda text-texto-2;
}
.progresso__trilho {
    @apply h-1.5 w-full max-w-md overflow-hidden rounded-full bg-superficie-3;
}
.progresso__barra {
    @apply h-full rounded-full bg-marca transition-[width] duration-500;
}
/* #endregion */

/* #region Cartões de módulo (1/2/3 colunas) */
.grade-modulos {
    @apply grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3;
}
.modulo__topo {
    @apply flex items-center justify-between gap-3;
}
.modulo__numero {
    @apply font-mono text-subtitulo text-marca-clara;
}
.modulo__situacao {
    @apply inline-flex items-center gap-1.5 rounded-full border border-borda px-2.5 py-1 text-legenda font-medium text-texto-3;
}
.modulo__situacao--concluido {
    @apply border-sucesso/30 bg-sucesso/10 text-sucesso;
}
.modulo__situacao--proximo {
    @apply border-marca/40 bg-marca/10 text-marca-clara;
}
.modulo__icone {
    @apply h-3.5 w-3.5;
}
.modulo__textos {
    @apply flex flex-1 flex-col gap-1;
}
.modulo__titulo {
    @apply text-titulo text-texto;
}
.modulo__descricao {
    @apply text-corpo text-texto-2;
}
.modulo__acao {
    @apply self-start;
}
/* #endregion */
</style>
