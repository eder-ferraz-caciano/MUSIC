<script setup lang="ts">
import { Activity, BookOpen, Drum, Dumbbell, Gauge, Target } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Botao from '../../componentes/Botao.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Pagina from '../../componentes/Pagina.vue'
import CartaoAtalho from './componentes/CartaoAtalho.vue'
import ResumoTreinoTopo from './componentes/ResumoTreinoTopo.vue'
import CartaoSeuTreino from './componentes/CartaoSeuTreino.vue'
import CartaoJornada from './componentes/CartaoJornada.vue'
import CartaoCurso from './componentes/CartaoCurso.vue'
import CartaoGuitarra from './componentes/CartaoGuitarra.vue'
import { CURSOS_IDS } from '../../compartilhado/aprendizados/aprendizados'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { useJornada } from '../../compartilhado/jornada/jornada.estado'
import PlanoDoDia from './componentes/PlanoDoDia.vue'
import CartaoModulo, { type Situacao } from './componentes/CartaoModulo.vue'
import { useProgressStore, type IdLicao } from '../../compartilhado/progresso.estado'
import { RITMOS } from '../../compartilhado/ritmos'
import { CATEGORY_META, chordDictionary } from '../dicionario/dados/acordes'
import { CATEGORY_META as CATEGORIAS_PROGRESSAO, progressions } from '../dicionario/dados/progressoes'

// #region Estado (a guarda de rota já garante que há nome salvo)

const store = useProgressStore()
const preferencias = usePreferencias()
const jornada = useJornada()
const guitarraDepois = computed(() => jornada.vencidos.length < 3)
const outrosCursos = computed(() => CURSOS_IDS.filter((c) => c !== preferencias.curso))
const router = useRouter()

// #endregion

// #region Saudação pela hora do dia
const hora = new Date().getHours()
const saudacao = hora < 5 ? 'Boa madrugada' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'
// #endregion

// #region Trilha de lições

interface Modulo {
    id: IdLicao
    titulo: string
    descricao: string
    rota: string
}

const MODULOS: readonly Modulo[] = [
    { id: 'intro', titulo: 'Introdução', descricao: 'O básico do instrumento e da teoria', rota: '/licoes/introducao' },
    { id: 'chords', titulo: 'Acordes', descricao: 'Do básico às cinco formas no braço', rota: '/licoes/acordes' },
    { id: 'scales', titulo: 'Escalas', descricao: 'Mapeando o braço, casa a casa', rota: '/licoes/escalas' },
    { id: 'guitar', titulo: 'Guitarra', descricao: 'Power chords, abafado e bends', rota: '/licoes/guitarra' },
]
const concluidos = computed(() => MODULOS.filter((m) => store.isLessonComplete(m.id)).length)

// Próximo módulo = primeiro ainda não concluído; quem estuda teclado ou voz tem a próxima aula no próprio curso
const idProximo = computed<IdLicao | undefined>(() =>
    preferencias.curso ? undefined : MODULOS.find((m) => !store.isLessonComplete(m.id))?.id,
)

const situacao = (id: IdLicao): Situacao =>
    store.isLessonComplete(id) ? 'concluido' : id === idProximo.value ? 'proximo' : 'pendente'

// Número do módulo com dois dígitos ("01")
const numero = (indice: number): string => String(indice + 1).padStart(2, '0')

// Percentual concluído para a barra de progresso
const percentual = computed(() => Math.round((concluidos.value / MODULOS.length) * 100))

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
            :sobretitulo="`${saudacao}, ${store.userName}.`"
            titulo="Hora de tocar"
            descricao="Uma sessão curta por dia vale mais que uma maratona no fim de semana."
        />
        <div class="painel__resumo">
            <ResumoTreinoTopo />
            <RouterLink to="/evolucao" class="painel__evolucao">Ver sua evolução →</RouterLink>
        </div>
        <!-- Quem estuda teclado ou voz vê o curso no lugar do plano de cordas -->
        <CartaoCurso v-if="preferencias.curso" :curso="preferencias.curso" principal />
        <template v-else>
            <PlanoDoDia />
            <CartaoGuitarra v-if="preferencias.instrumento === 'guitarra' && !guitarraDepois" />
            <CartaoJornada />
            <!-- Nos Dias 1–3 a jornada vem primeiro: power chords e bends ficam para depois -->
            <CartaoGuitarra v-if="preferencias.instrumento === 'guitarra' && guitarraDepois" />
        </template>

        <section class="progresso" aria-label="Progresso das lições">
            <h2 class="progresso__titulo">{{ preferencias.curso ? 'Lições de violão e guitarra' : 'Lições' }}</h2>
            <p class="progresso__texto" aria-live="polite">
                {{ concluidos }} de {{ MODULOS.length }} módulos concluídos
            </p>
            <div
                class="progresso__trilho"
                role="progressbar"
                aria-label="Módulos concluídos"
                :aria-valuenow="concluidos"
                aria-valuemin="0"
                :aria-valuemax="MODULOS.length"
            >
                <div class="progresso__barra" :style="{ width: `${percentual}%` }"></div>
            </div>
        </section>
        <!-- #endregion -->

        <!-- #region Módulos -->
        <div class="grade-modulos">
            <CartaoModulo
                v-for="(m, i) in MODULOS"
                :key="m.id"
                :numero="numero(i)"
                :titulo="m.titulo"
                :descricao="m.descricao"
                :situacao="situacao(m.id)"
                @abrir="router.push(m.rota)"
            />
        </div>
        <!-- #endregion -->

        <!-- #region Teclado e Vozes: abertos a todos, fora da conta dos módulos de cordas -->
        <CartaoCurso v-for="c in outrosCursos" :key="c" :curso="c" />
        <!-- #endregion -->

        <CartaoSeuTreino />

        <!-- #region Praticar: atalhos para as ferramentas -->
        <CartaoAtalho
            :icone="Dumbbell"
            titulo="Praticar"
            texto="Treine notas e ouvido, afine o instrumento e toque no tempo."
        >
            <Botao v-for="f in FERRAMENTAS_PRATICA" :key="f.rota" variante="secundario" @click="router.push(f.rota)">
                <component :is="f.icone" aria-hidden="true" />
                {{ f.rotulo }}
            </Botao>
        </CartaoAtalho>
        <!-- #endregion -->

        <!-- #region Ritmos: atalho para as batidas -->
        <CartaoAtalho
            :icone="Drum"
            titulo="Ritmos"
            :texto="`${RITMOS.length} levadas de violão e guitarra, da primeira batida ao samba, com andamento que acelera junto com você.`"
        >
            <Botao variante="secundario" @click="router.push('/ritmos')">
                <Drum aria-hidden="true" />
                Abrir ritmos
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
            <Botao variante="secundario" @click="router.push('/dicionario')">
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
.progresso__titulo {
    @apply text-subtitulo text-texto;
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

/* #region Grade de módulos (1/2/4 colunas) */
.grade-modulos {
    @apply grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-4;
}
/* #endregion */
/* #region Resumo do topo + link para a evolução */
.painel__resumo {
    @apply flex flex-wrap items-center gap-3;
}
.painel__evolucao {
    @apply alvo-toque text-legenda font-semibold text-marca-clara hover:underline;
}
/* #endregion */
</style>
