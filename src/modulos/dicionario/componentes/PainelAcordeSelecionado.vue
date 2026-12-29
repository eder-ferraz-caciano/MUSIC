<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Hand, Lightbulb, ListPlus, Minus, Play, Plus } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { transporNomeAcorde } from '../../../compartilhado/teoria'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { CATEGORY_META } from '../dados/acordes'
import { aplicarCapo, CAPO_MAX, casaDoCapo } from '../dicionario.acordes'
import { useEstadoDicionario } from '../dicionario.estado'
import AcordeNoBraco from './AcordeNoBraco.vue'

// #region Painel flutuante: diagrama, capo/transposição, braço inteiro e ações
const { acordeSelecionado, transposicao, minhaProgressao, tocarAcorde, comoTocarAberto } = useEstadoDicionario()

const preferencias = usePreferencias()
const capo = computed(() => casaDoCapo(transposicao.value))
const nome = computed(() =>
    acordeSelecionado.value ? preferencias.rotulo(transporNomeAcorde(acordeSelecionado.value.name, capo.value)) : '',
)

/** Transposição sempre para cima (capotraste), parando em 0 e 11. */
const transpor = (passo: number) => (transposicao.value = casaDoCapo(transposicao.value + passo))

const tocar = () => {
    if (acordeSelecionado.value) tocarAcorde(aplicarCapo(acordeSelecionado.value, capo.value), false)
}

/** Confirmação curta após adicionar à progressão. */
const adicionado = ref(false)
const adicionar = () => {
    if (!acordeSelecionado.value) return
    minhaProgressao.adicionar(acordeSelecionado.value.id, capo.value)
    adicionado.value = true
}
watch(acordeSelecionado, () => (adicionado.value = false))

/** "Ver dedos": cada clique reinicia a animação dos dedos no diagrama. */
const chaveDedos = ref(0)
watch(acordeSelecionado, () => (chaveDedos.value = 0))
// #endregion
</script>

<template>
    <transition name="surgir-painel">
        <aside v-if="acordeSelecionado" class="painel-acorde" aria-label="Acorde selecionado">
            <div class="painel-acorde__corpo">
                <!-- #region Diagrama com o shape original + capo -->
                <div class="painel-acorde__diagrama">
                    <DiagramaAcorde
                        :chord="acordeSelecionado"
                        size="md"
                        :animar-dedos="chaveDedos > 0"
                        :chave="chaveDedos"
                    />
                    <!-- Linha sempre presente (só some visualmente) para os controles não pularem -->
                    <p class="painel-acorde__capo" :class="{ 'painel-acorde__capo--oculto': capo === 0 }">
                        Capo · Casa {{ capo || 1 }}
                    </p>
                </div>
                <!-- #endregion -->

                <!-- #region Textos -->
                <div class="painel-acorde__textos">
                    <EtiquetaCategoria
                        :rotulo="CATEGORY_META[acordeSelecionado.category].label"
                        :matiz="CATEGORY_META[acordeSelecionado.category].matiz"
                    />
                    <h3 class="painel-acorde__nome">{{ nome }}</h3>
                    <p v-if="capo > 0" class="painel-acorde__descricao">
                        Shape de {{ preferencias.rotulo(acordeSelecionado.name) }} com capotraste
                    </p>
                    <p v-else class="painel-acorde__descricao">{{ preferencias.notar(acordeSelecionado.desc) }}</p>
                    <p v-if="acordeSelecionado.tip && capo === 0" class="painel-acorde__dica">
                        <Lightbulb class="painel-acorde__dica-icone" aria-hidden="true" />
                        {{ preferencias.notar(acordeSelecionado.tip) }}
                    </p>
                </div>
                <!-- #endregion -->
            </div>

            <!-- #region Transposição e ações (linha inteira) -->
            <div class="painel-acorde__controles">
                <div class="transpor" role="group" aria-label="Capotraste">
                    <span class="transpor__rotulo">Capo</span>
                    <Botao tamanho="sm" aria-label="Capo uma casa abaixo" :disabled="capo === 0" @click="transpor(-1)">
                        <Minus aria-hidden="true" />
                    </Botao>
                    <span class="transpor__valor" aria-live="polite">
                        {{ capo === 0 ? 'Sem capo' : `Casa ${capo}` }}
                    </span>
                    <Botao
                        tamanho="sm"
                        aria-label="Capo uma casa acima"
                        :disabled="capo === CAPO_MAX"
                        @click="transpor(1)"
                    >
                        <Plus aria-hidden="true" />
                    </Botao>
                </div>

                <div class="painel-acorde__acoes">
                    <Botao variante="primario" tamanho="sm" @click="tocar">
                        <Play fill="currentColor" aria-hidden="true" />
                        Tocar
                    </Botao>
                    <Botao tamanho="sm" aria-label="Ver dedos entrando no acorde" @click="chaveDedos++">
                        <Hand aria-hidden="true" />
                        Ver dedos
                    </Botao>
                    <Botao tamanho="sm" @click="adicionar">
                        <ListPlus aria-hidden="true" />
                        {{ adicionado ? 'Adicionado!' : 'Adicionar à minha progressão' }}
                    </Botao>
                    <!-- Atalho para o popover do cabeçalho, que o painel pode cobrir -->
                    <Botao tamanho="sm" @click.stop="comoTocarAberto = true">Como tocar</Botao>
                    <Botao variante="fantasma" tamanho="sm" @click="acordeSelecionado = null">Fechar</Botao>
                </div>
            </div>
            <!-- #endregion -->

            <AcordeNoBraco :acorde="acordeSelecionado" :semitons="capo" />
        </aside>
    </transition>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Caixa flutuante
   Celular: folha acima da navegação inferior.
   Desktop: painel lateral à direita, deixando a grade de acordes visível. */
.painel-acorde {
    @apply fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-4 z-40 flex max-h-[60vh] flex-col gap-4 overflow-y-auto rounded-painel border border-borda-forte bg-superficie-2 p-4 shadow-elevada sm:p-5 lg:top-20 lg:bottom-4 lg:left-auto lg:max-h-none lg:w-[30rem];
}
.painel-acorde__corpo {
    @apply flex flex-col items-center gap-4 sm:flex-row sm:items-start;
}
.painel-acorde__diagrama {
    @apply flex shrink-0 flex-col items-center gap-1;
}
.painel-acorde__textos {
    @apply flex min-w-0 flex-1 flex-col items-start gap-1;
}
/* #endregion */

/* #region Textos */
.painel-acorde__nome {
    @apply mt-1 text-titulo text-texto;
}
.painel-acorde__descricao {
    @apply text-legenda text-texto-2;
}
.painel-acorde__capo {
    @apply text-legenda font-semibold text-marca-clara;
}
/* Reserva a altura da linha sem mostrá-la */
.painel-acorde__capo--oculto {
    @apply invisible;
}
.painel-acorde__dica {
    @apply mt-1 flex gap-1.5 border-l-2 border-marca/60 pl-2 text-legenda text-texto-2;
}
.painel-acorde__dica-icone {
    @apply mt-0.5 h-3.5 w-3.5 shrink-0 text-marca-clara;
}
/* #endregion */

/* #region Transposição e ações */
.painel-acorde__controles {
    @apply flex flex-wrap items-center gap-x-4 gap-y-2;
}
.transpor {
    @apply flex items-center gap-2;
}
.transpor__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
/* Largura fixa: os botões −/+ não mudam de lugar ao trocar o texto */
.transpor__valor {
    @apply w-20 shrink-0 text-center text-legenda whitespace-nowrap text-texto-2 tabular-nums;
}
.painel-acorde__acoes {
    @apply flex flex-wrap gap-2;
}
/* #endregion */

/* #region Entrada do painel (sobe e aparece; sem movimento com reduced-motion) */
.surgir-painel-enter-active {
    @apply transition-all duration-200 motion-reduce:transition-none;
}
.surgir-painel-enter-from {
    @apply translate-y-4 opacity-0;
}
/* #endregion */
</style>
