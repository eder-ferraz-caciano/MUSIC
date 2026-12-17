<script setup lang="ts">
import { computed } from 'vue'
import { Pause, Play } from 'lucide-vue-next'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { chordById } from '../dados/acordes'
import { CATEGORY_META, type Progression } from '../dados/progressoes'
import { useEstadoDicionario } from '../dicionario.estado'

// #region Propriedades e estado

const props = defineProps<{ progressao: Progression }>()
const { andamento, progressaoTocando, indiceTocando, tocarAcorde, alternarProgressao } = useEstadoDicionario()

const meta = computed(() => CATEGORY_META[props.progressao.category])
const tocando = computed(() => progressaoTocando.value === props.progressao.id)

/** BPM exibido: um acorde por tempo, ajustado pelo andamento. */
const bpm = computed(() => Math.round((60000 * andamento.value) / props.progressao.msPerChord))

// #endregion
</script>

<template>
    <article class="cartao-progressao">
        <!-- #region Cabeçalho -->
        <div class="cartao-progressao__meta">
            <EtiquetaCategoria :rotulo="meta.label" :matiz="meta.matiz" />
            <span class="cartao-progressao__graus">{{ progressao.roman }}</span>
        </div>
        <h3 class="cartao-progressao__nome">{{ progressao.name }}</h3>
        <p class="cartao-progressao__descricao">{{ progressao.desc }}</p>
        <p v-if="progressao.example" class="cartao-progressao__exemplo">Ex: {{ progressao.example }}</p>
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
            <button
                type="button"
                class="botao-progressao"
                :class="{ 'botao-progressao--tocando': tocando }"
                :aria-pressed="tocando"
                @click="alternarProgressao(progressao)"
            >
                <Pause v-if="tocando" fill="currentColor" class="botao-progressao__icone" aria-hidden="true" />
                <Play v-else fill="currentColor" class="botao-progressao__icone" aria-hidden="true" />
                {{ tocando ? 'Parar' : 'Tocar progressão' }}
            </button>
            <span class="cartao-progressao__bpm">{{ bpm }} bpm (1 acorde/tempo)</span>
        </div>
        <!-- #endregion -->
    </article>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão */
.cartao-progressao {
    @apply rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition-all hover:border-zinc-700;
}
.cartao-progressao__meta {
    @apply mb-2 flex items-center gap-2;
}
.cartao-progressao__graus {
    @apply font-mono text-[10px] text-zinc-500;
}
.cartao-progressao__nome {
    @apply mb-1 text-base font-black text-zinc-100;
}
.cartao-progressao__descricao {
    @apply mb-1 text-xs text-zinc-400;
}
.cartao-progressao__exemplo {
    @apply mb-4 text-[11px] text-zinc-500 italic;
}
/* #endregion */

/* #region Sequência */
.sequencia {
    @apply mb-4 flex flex-wrap items-center gap-2;
}
.sequencia__seta {
    @apply self-center text-xl font-light text-zinc-600;
}
/* #endregion */

/* #region Rodapé com botão de tocar */
.cartao-progressao__rodape {
    @apply flex items-center gap-3 border-t border-zinc-800 pt-3;
}
.cartao-progressao__bpm {
    @apply text-[11px] text-zinc-500;
}
.botao-progressao {
    @apply flex items-center gap-2 rounded-xl bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-200 transition-all hover:bg-zinc-700;
}
.botao-progressao--tocando,
.botao-progressao--tocando:hover {
    @apply bg-purple-500 text-white shadow-lg shadow-purple-500/30;
}
.botao-progressao__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */
</style>
