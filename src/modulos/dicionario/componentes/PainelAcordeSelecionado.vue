<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { Guitar, Hand, Lightbulb, ListPlus, Play, X } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { CATEGORY_META, chordDictionary } from '../dados/acordes'
import { aplicarCapo, casaDoCapo, nomeComCapo, nomesDoMesmoDesenho, pedidoDeFormas } from '../dicionario.acordes'
import { useEstadoDicionario } from '../dicionario.estado'
import AcordeNoBraco from './AcordeNoBraco.vue'
import ControleCapo from './ControleCapo.vue'

// #region Painel flutuante: diagrama, capo/transposição, braço inteiro e ações
const { acordeSelecionado, transposicao, minhaProgressao, tocarAcorde, comoTocarAberto, formaPedida } =
    useEstadoDicionario()

const preferencias = usePreferencias()
const capo = computed(() => casaDoCapo(transposicao.value))
const nome = computed(() =>
    acordeSelecionado.value ? preferencias.rotulo(nomeComCapo(acordeSelecionado.value, capo.value)) : '',
)

const tocar = () => {
    if (acordeSelecionado.value) tocarAcorde(aplicarCapo(acordeSelecionado.value, capo.value), false)
}

/** Tônica e tipo do acorde, quando ele tem formas no braço. */
const pedido = computed(() => acordeSelecionado.value && pedidoDeFormas(acordeSelecionado.value, capo.value))

/** Confirmação curta após adicionar à progressão. */
const adicionado = ref(false)
const adicionar = () => {
    if (!acordeSelecionado.value) return
    minhaProgressao.adicionar(acordeSelecionado.value.id, capo.value)
    adicionado.value = true
}
watch(acordeSelecionado, () => (adicionado.value = false))

/** Mesmo desenho com outra grafia no dicionário (F♯7 e G♭7). */
const outrosNomes = computed(() =>
    acordeSelecionado.value && capo.value === 0
        ? nomesDoMesmoDesenho(acordeSelecionado.value, chordDictionary).map(preferencias.rotulo).join(' ou ')
        : '',
)

/** Abrir leva o foco ao painel (o leitor de tela o anuncia); fechar devolve ao cartão do acorde. */
const painel = useTemplateRef<HTMLElement>('painel')
watch(
    () => acordeSelecionado.value?.id,
    async (id) => {
        if (!id) return
        await nextTick()
        painel.value?.focus({ preventScroll: true })
    },
)
const fechar = () => {
    const cartao = document.querySelector<HTMLElement>('.grade-acordes [aria-pressed="true"]')
    acordeSelecionado.value = null
    cartao?.focus({ preventScroll: true })
}

/** "Ver dedos": cada clique reinicia a animação dos dedos no diagrama. */
const chaveDedos = ref(0)
watch(acordeSelecionado, () => (chaveDedos.value = 0))
// #endregion
</script>

<template>
    <transition name="surgir-painel">
        <aside
            v-if="acordeSelecionado"
            ref="painel"
            class="painel-acorde"
            :aria-label="`Acorde selecionado: ${nome}`"
            tabindex="-1"
        >
            <!-- #region Barra fixa: nome, tocar e fechar sempre à vista -->
            <div class="painel-acorde__barra">
                <h2 class="painel-acorde__nome">{{ nome }}</h2>
                <Botao variante="primario" tamanho="sm" @click="tocar">
                    <Play fill="currentColor" aria-hidden="true" />
                    Tocar
                </Botao>
                <Botao variante="fantasma" tamanho="sm" @click="fechar"><X aria-hidden="true" />Fechar</Botao>
            </div>
            <!-- #endregion -->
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
                    <p v-if="outrosNomes" class="painel-acorde__descricao">Também se escreve {{ outrosNomes }}</p>
                    <p v-if="capo > 0" class="painel-acorde__descricao">
                        Forma de {{ preferencias.rotulo(acordeSelecionado.name) }} com capotraste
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
                <!-- No celular o painel cobre a linha de som da tela -->
                <SeletorTimbre class="painel-acorde__som" />
                <ControleCapo v-model="transposicao" />

                <div class="painel-acorde__acoes">
                    <Botao tamanho="sm" aria-label="Ver dedos entrando no acorde" @click="chaveDedos++">
                        <Hand aria-hidden="true" />
                        Ver dedos
                    </Botao>
                    <Botao v-if="pedido" tamanho="sm" @click="formaPedida = pedido">
                        <Guitar aria-hidden="true" />
                        Todas as formas
                    </Botao>
                    <Botao tamanho="sm" @click="adicionar">
                        <ListPlus aria-hidden="true" />
                        {{ adicionado ? 'Adicionado!' : 'Adicionar à minha progressão' }}
                    </Botao>
                    <!-- Atalho para o popover do cabeçalho, que o painel pode cobrir -->
                    <Botao tamanho="sm" @click.stop="comoTocarAberto = true">Como tocar</Botao>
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
/* Gruda no alto do painel enquanto o resto rola */
.painel-acorde__barra {
    @apply sticky -top-4 z-50 -mx-4 -mt-4 flex items-center gap-2 border-b border-borda bg-superficie-2 px-4 py-2 sm:-top-5 sm:-mx-5 sm:-mt-5 sm:px-5;
}
/* Letra muito ampliada: o nome ganha a linha inteira */
@media (width < 19rem) {
    .painel-acorde__barra {
        @apply flex-wrap;
    }
    .painel-acorde__nome {
        @apply w-full text-subtitulo;
    }
    .painel-acorde__barra :deep(.botao) {
        @apply min-w-0 flex-1 gap-1 px-1;
        font-size: min(0.8125rem, 5vw);
    }
    .painel-acorde__diagrama {
        @apply max-w-full shrink;
    }
}
.painel-acorde__som {
    @apply lg:hidden;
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
    @apply mr-auto min-w-0 truncate text-titulo text-texto;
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
