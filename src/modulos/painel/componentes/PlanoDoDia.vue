<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { useEstatisticasTreino } from '../../../compartilhado/treino/estatisticas.estado'
import { trilhaDo } from '../../trilha/trilha.dados'
import { MUSICAS } from '../../musicas/musicas.dados'
import type { IdCurso } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import { planoDoCurso } from '../painel.plano-curso'
import { minutosDoPlano, planoDoDia, type BlocoPlano, type TipoBloco } from '../painel.plano'

// #region Plano de hoje montado a partir do que o aluno já fez
const roteador = useRouter()
const jornada = useJornada()
const estatisticas = useEstatisticasTreino()
const preferencias = usePreferencias()

const aprendizados = useAprendizados()
const doCurso = (curso: IdCurso) =>
    planoDoCurso({
        curso,
        concluidas: aprendizados.dados.concluidas[curso],
        inicio: aprendizados.dados.inicio[curso],
        revisoesHoje: estatisticas.revisaoHoje.length,
    })
const dasCordas = () =>
    planoDoDia({
        jornada: jornada.dados,
        trilha: trilhaDo(preferencias.instrumento, preferencias.notacao),
        musicas: MUSICAS,
        revisoesHoje: estatisticas.revisaoHoje.length,
        instrumento: preferencias.instrumento,
        notacao: preferencias.notacao,
    })
const plano = computed(() => (preferencias.curso ? doCurso(preferencias.curso) : dasCordas()))
const minutos = computed(() => minutosDoPlano(plano.value))

const VERBO = computed<Record<TipoBloco, string>>(() => ({
    aquecer: 'Aquecer',
    aprender: 'Aprender',
    tocar: preferencias.curso === 'vozes' ? 'Cantar' : 'Tocar',
}))
// A rota pode trazer a própria busca (?velocidade=50); `query` abre no passo ou andamento do cartão
const abrir = (b: BlocoPlano) => roteador.push(b.query ? { path: b.rota, query: b.query } : b.rota)
// #endregion
</script>

<template>
    <section class="plano" aria-labelledby="plano-titulo">
        <!-- #region Cabeçalho da folha -->
        <header class="plano__cabecalho">
            <h2 id="plano-titulo" class="plano__titulo">Plano de hoje</h2>
            <p class="plano__tempo">≈ {{ minutos }} min</p>
        </header>
        <!-- #endregion -->

        <!-- #region Três blocos: aquecer, aprender, tocar -->
        <ol class="plano__lista">
            <li v-for="(b, i) in plano" :key="b.tipo" class="plano__item">
                <button type="button" class="plano__bloco" @click="abrir(b)">
                    <span class="plano__numero">{{ i + 1 }}</span>
                    <span class="plano__textos">
                        <span class="plano__verbo"
                            >{{ VERBO[b.tipo] }} · <span class="plano__minutos">{{ b.minutos }} min</span></span
                        >
                        <span class="plano__nome">{{ b.titulo }}</span>
                        <span class="plano__detalhe">{{ b.detalhe }}</span>
                    </span>
                    <ArrowUpRight class="plano__seta" aria-hidden="true" />
                </button>
            </li>
        </ol>
        <!-- #endregion -->
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Folha de caderno com margem laranja */
.plano {
    @apply relative flex flex-col gap-4 rounded-cartao bg-papel px-5 py-6 text-tinta shadow-elevada sm:px-8;
    background-image:
        linear-gradient(90deg, transparent 1.6rem, rgb(255 106 61 / 0.4) 1.6rem 1.7rem, transparent 1.7rem),
        repeating-linear-gradient(180deg, transparent 0 31px, rgb(29 23 18 / 0.07) 31px 32px);
}
.plano__cabecalho {
    @apply flex flex-wrap items-baseline justify-between gap-x-4 pl-6;
}
.plano__titulo {
    @apply font-serifa text-3xl text-tinta italic;
}
.plano__tempo {
    @apply font-mono text-sm text-tinta/80;
}
/* #endregion */

/* #region Blocos: número grande, verbo, nome e detalhe */
.plano__lista {
    @apply grid grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-3 lg:gap-4;
}
.plano__bloco {
    @apply transicao flex w-full items-start gap-3 rounded-controle p-3 text-left hover:bg-tinta/5 active:translate-y-px;
}
.plano__numero {
    /* largura fixa: o "1" estreito não desalinha o texto dos itens */
    @apply w-[min(2rem,9vw)] shrink-0 text-center font-display text-[min(3rem,14vw)] leading-[0.8] font-black text-marca-escura;
}
.plano__textos {
    @apply flex min-w-0 flex-1 flex-col gap-0.5;
}
.plano__verbo {
    @apply text-sobretitulo text-tinta/80 uppercase;
}
/* "7 min" nunca se separa; a seta fica fora do texto */
.plano__minutos {
    @apply whitespace-nowrap;
}
.plano__nome {
    @apply font-display text-subtitulo leading-tight font-black wrap-anywhere text-tinta;
}
.plano__detalhe {
    @apply text-legenda text-tinta/85;
}
.plano__seta {
    @apply h-5 w-5 shrink-0 text-tinta/40;
}
.plano__bloco:hover .plano__seta {
    @apply text-marca;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .plano__bloco {
        @apply flex-col;
    }
    .plano__textos {
        @apply w-full;
    }
    .plano__nome {
        font-size: min(1.375rem, 6.8vw);
    }
    .plano__seta {
        @apply hidden;
    }
}
/* #endregion */
</style>
