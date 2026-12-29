<script setup lang="ts">
import { computed } from 'vue'
import { Pause, Play } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../dados/acordes'
import { CATEGORY_META, type Progression } from '../dados/progressoes'
import { useEstadoDicionario } from '../dicionario.estado'

// #region Propriedades e estado

const props = defineProps<{ progressao: Progression }>()
const { andamento, progressaoTocando, indiceTocando, tocarAcorde, alternarProgressao } = useEstadoDicionario()

const { notar } = usePreferencias()
const meta = computed(() => CATEGORY_META[props.progressao.category])
const tocando = computed(() => progressaoTocando.value === props.progressao.id)

/** BPM exibido: um acorde por tempo, ajustado pelo andamento. */
const bpm = computed(() => Math.round((60000 * andamento.value) / props.progressao.msPerChord))

// #endregion
</script>

<template>
    <Cartao tag="article" espacamento="md" class="cartao-progressao">
        <!-- #region Cabeçalho -->
        <div class="cartao-progressao__meta">
            <EtiquetaCategoria :rotulo="meta.label" :matiz="meta.matiz" />
            <span class="cartao-progressao__graus">{{ progressao.roman }}</span>
        </div>
        <h3 class="cartao-progressao__nome">{{ notar(progressao.name) }}</h3>
        <p class="cartao-progressao__descricao">{{ notar(progressao.desc) }}</p>
        <p v-if="progressao.example" class="cartao-progressao__exemplo">Ex: {{ notar(progressao.example) }}</p>
        <!-- #endregion -->

        <!-- #region Sequência de acordes -->
        <div class="sequencia">
            <template v-for="(id, i) in progressao.chordIds" :key="i">
                <DiagramaAcorde
                    v-if="chordById[id]"
                    :chord="chordById[id]!"
                    :playing="tocando && indiceTocando === i"
                    @click="tocarAcorde(chordById[id]!)"
                />
                <span v-if="i < progressao.chordIds.length - 1" class="sequencia__seta" aria-hidden="true">→</span>
            </template>
        </div>
        <!-- #endregion -->

        <!-- #region Reprodução -->
        <div class="cartao-progressao__rodape">
            <Botao
                variante="primario"
                tamanho="sm"
                :ativo="tocando"
                :aria-pressed="tocando"
                @click="alternarProgressao(progressao)"
            >
                <Pause v-if="tocando" fill="currentColor" aria-hidden="true" />
                <Play v-else fill="currentColor" aria-hidden="true" />
                {{ tocando ? 'Parar' : 'Tocar progressão' }}
            </Botao>
            <span class="cartao-progressao__bpm">{{ bpm }} bpm (1 acorde/tempo)</span>
        </div>
        <!-- #endregion -->
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão (base visual vem do Cartao global) */
.cartao-progressao {
    @apply gap-3;
}
.cartao-progressao__meta {
    @apply flex flex-wrap items-center gap-2;
}
.cartao-progressao__graus {
    @apply font-mono text-legenda text-texto-3;
}
.cartao-progressao__nome {
    @apply text-titulo text-texto;
}
.cartao-progressao__descricao {
    @apply -mt-2 text-corpo text-texto-2;
}
.cartao-progressao__exemplo {
    @apply text-legenda text-texto-3;
}
/* #endregion */

/* #region Sequência */
.sequencia {
    @apply flex flex-wrap items-center gap-2;
}
.sequencia__seta {
    @apply self-center text-texto-3;
}
/* #endregion */

/* #region Rodapé com botão de tocar */
.cartao-progressao__rodape {
    @apply mt-auto flex flex-wrap items-center gap-3 border-t border-borda pt-3;
}
.cartao-progressao__bpm {
    @apply text-legenda text-texto-3 tabular-nums;
}
/* #endregion */
</style>
