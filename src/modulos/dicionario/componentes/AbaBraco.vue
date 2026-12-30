<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import Abas from '../../../componentes/Abas.vue'
import Botao from '../../../componentes/Botao.vue'
import BracoGuitarra from '../../../componentes/BracoGuitarra.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { useSequenciaNotas } from '../../../compartilhado/sequencia-notas'
import { nomeDoGrau } from '../../../compartilhado/teoria'
import { useEstadoDicionario } from '../dicionario.estado'
import { useFormas } from '../formas.estado'
import FiltrosBraco from './FiltrosBraco.vue'
import NavegacaoFormas from './NavegacaoFormas.vue'

// #region Formas no braço: filtros, navegação, braço e som
const { formaPedida, tocarAcorde, parar } = useEstadoDicionario()
const preferencias = usePreferencias()
const veioDeAcorde = !!formaPedida.value
const formas = useFormas(formaPedida.value)
const { ver, atual, seguinte, notas, titulo, rotulo, comVizinhos, casas, altaDemais, emComum, itens, nomeDaCasa } =
    formas
// Pedido atendido: voltar à aba depois abre no que o aluno escolher
formaPedida.value = null

/** Vindo do painel de um acorde, a página estava rolada: mostra a forma e leva o foco a ela. */
const cabecalho = ref<HTMLElement | null>(null)
onMounted(() => {
    if (!veioDeAcorde) return
    cabecalho.value?.focus({ preventScroll: true })
    cabecalho.value?.scrollIntoView({ block: 'start' })
})

const ROTULOS = [
    { id: 'notas', rotulo: 'Notas' },
    { id: 'graus', rotulo: 'Graus' },
] as const
const legenda = computed(() =>
    formas.intervalos.value.map((i) => nomeDoGrau(formas.tonica.value, i, formas.intervalos.value)),
)
const regiao = computed(() => atual.value && ([atual.value.menorCasa, atual.value.maiorCasa] as const))
// #endregion

// #region Som: acorde no ataque escolhido; escala e arpejo sobem e descem, nota a nota
const intervaloMs = ref(280)
const { notaTocando, tocar: tocarNotas, parar: pararNotas } = useSequenciaNotas(intervaloMs)
const tocando = computed(() => !!notaTocando.value)
const ouvir = () => {
    if (!atual.value) return
    if (tocando.value) return pararNotas()
    if (atual.value.diagrama) return void tocarAcorde(atual.value.diagrama, false)
    const sobe = atual.value.tons
    void tocarNotas([...sobe, ...sobe.slice(0, -1).reverse()])
}
/** Trocar de forma cala a anterior. */
watch(atual, () => {
    pararNotas()
    parar()
})
// #endregion
</script>

<template>
    <section class="aba-braco" aria-label="Formas no braço">
        <FiltrosBraco :formas="formas" />

        <!-- #region Nome, notas e braço -->
        <div class="aba-braco__quadro">
            <header class="aba-braco__topo">
                <div>
                    <h2 ref="cabecalho" class="aba-braco__titulo" tabindex="-1">{{ preferencias.notar(titulo) }}</h2>
                    <p class="aba-braco__notas">
                        <span
                            v-for="(n, i) in legenda"
                            :key="n"
                            class="aba-braco__nota"
                            :class="{ 'aba-braco__nota--tonica': i === 0 }"
                            >{{ preferencias.rotulo(n) }}</span
                        >
                    </p>
                </div>
                <div class="aba-braco__opcoes">
                    <Abas v-model="rotulo" :itens="ROTULOS" rotulo-grupo="Texto das notas" />
                    <Botao
                        tamanho="sm"
                        :ativo="comVizinhos"
                        :aria-pressed="comVizinhos"
                        @click="comVizinhos = !comVizinhos"
                    >
                        Ver vizinhas
                    </Botao>
                </div>
            </header>

            <NavegacaoFormas :formas="formas" />
            <BracoGuitarra
                :active-notes="notas"
                :nome-da-casa="nomeDaCasa"
                :frets="casas"
                :playing-note="notaTocando"
                :regiao="regiao"
                interactive-notes
            />

            <div class="aba-braco__detalhe">
                <DiagramaAcorde v-if="atual?.diagrama" :chord="atual.diagrama" size="md" />
                <div class="aba-braco__textos">
                    <Botao variante="primario" class="aba-braco__ouvir" @click="ouvir">
                        <Square v-if="tocando" fill="currentColor" aria-hidden="true" />
                        <Play v-else fill="currentColor" aria-hidden="true" />
                        {{ tocando ? 'Parar' : ver === 'acordes' ? 'Ouvir acorde' : 'Ouvir subindo e descendo' }}
                    </Botao>
                    <p v-if="atual?.baixo" class="aba-braco__texto">
                        Baixo em {{ preferencias.rotulo(atual.baixo) }}. A faixa clara no braço mostra onde a mão fica.
                    </p>
                    <p v-else-if="seguinte" class="aba-braco__texto">
                        {{ emComum }} notas deste desenho também estão no próximo: use uma delas para passar de um ao
                        outro.
                    </p>
                    <p v-else class="aba-braco__texto">Último desenho: daqui, volte pelos anteriores até a pestana.</p>
                    <p v-if="altaDemais" class="aba-braco__aviso">
                        Passa da 12ª casa: no violão, o corpo atrapalha a mão. Treine primeiro as formas mais baixas.
                    </p>
                    <p class="aba-braco__alcance">
                        {{ itens.length }} no alcance
                        {{ preferencias.instrumento === 'violao' ? 'do violão' : 'da guitarra' }} (até a casa
                        {{ casas }}).
                    </p>
                </div>
            </div>
        </div>
        <!-- #endregion -->
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Quadro com o braço */
.aba-braco {
    @apply flex min-w-0 flex-col gap-6;
}
.aba-braco__quadro {
    @apply flex min-w-0 flex-col gap-4 rounded-painel border border-borda bg-superficie-1 p-4 sm:p-6;
}
.aba-braco__topo {
    @apply flex flex-wrap items-start justify-between gap-4;
}
.aba-braco__titulo {
    /* Folga para o cabeçalho fixo do app */
    @apply scroll-mt-24 text-titulo text-texto outline-none;
}
.aba-braco__notas {
    @apply mt-2 flex flex-wrap gap-1.5;
}
.aba-braco__nota {
    @apply rounded-full border border-borda bg-superficie-2 px-2 py-0.5 font-mono text-legenda text-texto-2;
}
.aba-braco__nota--tonica {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.aba-braco__opcoes {
    @apply flex flex-wrap items-center gap-2;
}
/* #endregion */

/* #region Diagrama, som e explicações */
.aba-braco__detalhe {
    @apply flex flex-col items-center gap-5 sm:flex-row sm:items-start;
}
.aba-braco__textos {
    @apply flex min-w-0 flex-1 flex-col items-start gap-3;
}
.aba-braco__ouvir {
    @apply w-full sm:w-64;
}
.aba-braco__texto {
    @apply max-w-prose text-sm text-texto-2;
}
.aba-braco__aviso {
    @apply max-w-prose border-l-2 border-destaque pl-3 text-sm text-destaque;
}
.aba-braco__alcance {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
