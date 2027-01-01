<script setup lang="ts">
import { computed, ref } from 'vue'
import Pagina from '../../componentes/Pagina.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Cartao from '../../componentes/Cartao.vue'
import EstadoVazio from '../../componentes/EstadoVazio.vue'
import { TrendingUp } from 'lucide-vue-next'
import { useJornada } from '../../compartilhado/jornada/jornada.estado'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { useEstatisticasTreino } from '../../compartilhado/treino/estatisticas.estado'
import { dataLocal } from '../../compartilhado/treino/sequencia'
import GraficoLinha from './componentes/GraficoLinha.vue'
import CalendarioPratica from './componentes/CalendarioPratica.vue'
import AulasDosCursos from './componentes/AulasDosCursos.vue'
import GuardarProgresso from './componentes/GuardarProgresso.vue'
import DiaUmHoje from './componentes/DiaUmHoje.vue'
import { diaUmXHoje, ganho, paresMedidos, seriePorDia } from './evolucao'
import { useEvolucao } from './evolucao.estado'

// #region Dados da tela: dias praticados, par escolhido e séries
const jornada = useJornada()
const treino = useEstatisticasTreino()
const { historico } = useEvolucao()
const hoje = dataLocal(new Date())
// Dia praticado = trilha, treino ou qualquer medição registrada
const dias = computed(() => [
    ...new Set([...jornada.dados.dias, ...treino.dados.dias, ...historico.value.map((m) => m.data)]),
])

const preferencias = usePreferencias()
const { rotulo } = preferencias
/** Par ("Em→G") na notação do aluno. */
const nomeDoPar = (p: string) => p.split('→').map(rotulo).join('→')
const pares = computed(() => paresMedidos(historico.value))
const parEscolhido = ref<string | null>(null)
const par = computed(() => parEscolhido.value ?? pares.value[0] ?? null)
const serieTroca = computed(() => (par.value ? seriePorDia(historico.value, 'troca', par.value) : []))
const serieRitmo = computed(() => seriePorDia(historico.value, 'ritmo'))
const ganhoTroca = computed(() => ganho(serieTroca.value))
const comparaTroca = computed(() => diaUmXHoje(serieTroca.value, 'trocas/min'))
const comparaRitmo = computed(() => diaUmXHoje(serieRitmo.value, 'pontos de precisão'))
// #endregion
</script>

<template>
    <Pagina>
        <CabecalhoPagina
            sobretitulo="Seu caderno de bordo"
            titulo="Evolução"
            :descricao="
                preferencias.curso
                    ? 'Seus dias de prática e as aulas concluídas.'
                    : 'Números medidos pelo app: trocas de acorde por minuto, precisão no ritmo e dias de prática.'
            "
        />

        <!-- #region Dia 1 × hoje: a primeira coisa que o aluno vê -->
        <div v-if="comparaTroca || comparaRitmo" class="evolucao__dia-um">
            <DiaUmHoje
                v-if="comparaTroca"
                :comparacao="comparaTroca"
                unidade="trocas/min"
                :titulo="`Troca ${nomeDoPar(par ?? '')}`"
            />
            <DiaUmHoje v-if="comparaRitmo" :comparacao="comparaRitmo" unidade="% no tempo" titulo="Ritmo" />
        </div>
        <!-- #endregion -->

        <Cartao titulo="Dias de prática">
            <CalendarioPratica :dias="dias" :hoje="hoje" />
        </Cartao>

        <AulasDosCursos />

        <!-- #region Trocas por minuto, um par por vez -->
        <!-- Teclado e voz não passam pela trilha: sem medição, o cartão não aparece -->
        <Cartao v-if="par || !preferencias.curso" titulo="Trocas por minuto">
            <template v-if="par">
                <div class="evolucao__pares" role="group" aria-label="Par de acordes">
                    <button
                        v-for="p in pares"
                        :key="p"
                        type="button"
                        class="evolucao__par"
                        :aria-pressed="p === par"
                        @click="parEscolhido = p"
                    >
                        {{ nomeDoPar(p) }}
                    </button>
                </div>
                <p v-if="ganhoTroca" class="evolucao__frase">
                    Começou com <strong>{{ ganhoTroca.primeiro }}</strong>, melhor marca
                    <strong>{{ ganhoTroca.melhor }}</strong> trocas/min.
                </p>
                <GraficoLinha
                    :pontos="serieTroca"
                    unidade="trocas/min"
                    :rotulo="`Trocas por minuto de ${nomeDoPar(par)}`"
                />
            </template>
            <EstadoVazio
                v-else
                :icone="TrendingUp"
                titulo="Nenhuma troca medida ainda"
                texto="Faça o treino de 1 minuto na trilha (começa no Dia 2) e o gráfico começa aqui."
            />
        </Cartao>
        <!-- #endregion -->

        <Cartao v-if="serieRitmo.length || !preferencias.curso" titulo="Precisão no ritmo">
            <GraficoLinha
                v-if="serieRitmo.length"
                :pontos="serieRitmo"
                unidade="% no tempo"
                :maximo-fixo="100"
                rotulo="Precisão no ritmo por dia"
            />
            <EstadoVazio
                v-else
                cena="metronomo"
                :icone="TrendingUp"
                titulo="Nenhum treino de ritmo ainda"
                texto="Faça o ritmo medido da trilha (Dias 5 e 6): a precisão de cada sessão aparece aqui."
            />
        </Cartao>

        <GuardarProgresso />
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Dia 1 × hoje lado a lado no desktop */
.evolucao__dia-um {
    @apply grid gap-6 sm:grid-cols-2;
}
/* #endregion */

/* #region Seletor de par e frase de ganho */
.evolucao__pares {
    @apply flex flex-wrap gap-2;
}
.evolucao__par {
    @apply alvo-toque rounded-full border border-borda-forte px-3 font-mono text-sm text-texto-2 aria-pressed:border-marca aria-pressed:text-marca-clara;
}
.evolucao__frase {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
