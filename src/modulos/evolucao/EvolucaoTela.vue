<script setup lang="ts">
import { computed, ref } from 'vue'
import Pagina from '../../componentes/Pagina.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Cartao from '../../componentes/Cartao.vue'
import EstadoVazio from '../../componentes/EstadoVazio.vue'
import { TrendingUp } from 'lucide-vue-next'
import { useJornada } from '../../compartilhado/jornada/jornada.estado'
import { useEstatisticasTreino } from '../../compartilhado/treino/estatisticas.estado'
import { dataLocal } from '../../compartilhado/treino/sequencia'
import GraficoLinha from './componentes/GraficoLinha.vue'
import CalendarioPratica from './componentes/CalendarioPratica.vue'
import { ganho, paresMedidos, seriePorDia } from './evolucao'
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

const pares = computed(() => paresMedidos(historico.value))
const parEscolhido = ref<string | null>(null)
const par = computed(() => parEscolhido.value ?? pares.value[0] ?? null)
const serieTroca = computed(() => (par.value ? seriePorDia(historico.value, 'troca', par.value) : []))
const serieRitmo = computed(() => seriePorDia(historico.value, 'ritmo'))
const ganhoTroca = computed(() => ganho(serieTroca.value))
// #endregion
</script>

<template>
    <Pagina>
        <CabecalhoPagina
            sobretitulo="Seu caderno de bordo"
            titulo="Evolução"
            descricao="Números medidos pelo app: trocas de acorde por minuto, precisão no ritmo e dias de prática."
        />

        <Cartao titulo="Dias de prática">
            <CalendarioPratica :dias="dias" :hoje="hoje" />
        </Cartao>

        <!-- #region Trocas por minuto, um par por vez -->
        <Cartao titulo="Trocas por minuto">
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
                        {{ p }}
                    </button>
                </div>
                <p v-if="ganhoTroca" class="evolucao__frase">
                    Começou com <strong>{{ ganhoTroca.primeiro }}</strong>, melhor marca
                    <strong>{{ ganhoTroca.melhor }}</strong> trocas/min.
                </p>
                <GraficoLinha :pontos="serieTroca" unidade="trocas/min" :rotulo="`Trocas por minuto de ${par}`" />
            </template>
            <EstadoVazio
                v-else
                :icone="TrendingUp"
                titulo="Nenhuma troca medida ainda"
                texto="Faça o treino de 1 minuto na trilha (Dia 6) e o gráfico começa aqui."
            />
        </Cartao>
        <!-- #endregion -->

        <Cartao titulo="Precisão no ritmo">
            <GraficoLinha
                v-if="serieRitmo.length"
                :pontos="serieRitmo"
                unidade="%"
                rotulo="Precisão no ritmo por dia"
            />
            <EstadoVazio
                v-else
                :icone="TrendingUp"
                titulo="Nenhum treino de ritmo ainda"
                texto="No Metrônomo, calibre e faça o treino de ritmo: a precisão de cada sessão aparece aqui."
            />
        </Cartao>
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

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
