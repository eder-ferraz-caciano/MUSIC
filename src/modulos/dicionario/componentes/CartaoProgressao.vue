<script setup lang="ts">
import { computed } from 'vue'
import Cartao from '../../../componentes/Cartao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../dados/acordes'
import { CATEGORY_META, type Progression } from '../dados/progressoes'
import { levadaSugerida } from '../dados/levadas'
import { useEstadoDicionario } from '../dicionario.estado'
import PlayerProgressao from './PlayerProgressao.vue'

// #region Propriedades e estado

const props = defineProps<{ progressao: Progression }>()
const { player, tocarAcorde } = useEstadoDicionario()

const { notar } = usePreferencias()
const meta = computed(() => CATEGORY_META[props.progressao.category])
const acordes = computed(() => props.progressao.chordIds.flatMap((id) => chordById[id] ?? []))
/** Posição do acorde que soa nesta progressão; -1 parada. */
const indice = computed(() => (player.aberta.value === props.progressao.id ? player.quadro.value.acorde : -1))
// #endregion
</script>

<template>
    <Cartao tag="article" espacamento="md" class="cartao-progressao">
        <!-- #region Cabeçalho -->
        <div class="cartao-progressao__meta">
            <EtiquetaCategoria :rotulo="meta.label" :matiz="meta.matiz" />
            <span class="cartao-progressao__graus">{{ progressao.roman }}</span>
        </div>
        <h2 class="cartao-progressao__nome">{{ notar(progressao.name) }}</h2>
        <p class="cartao-progressao__descricao">{{ notar(progressao.desc) }}</p>
        <p v-if="progressao.example" class="cartao-progressao__exemplo">Ex: {{ notar(progressao.example) }}</p>
        <!-- #endregion -->

        <!-- #region Sequência de acordes -->
        <div class="sequencia">
            <template v-for="(c, i) in acordes" :key="i">
                <DiagramaAcorde :chord="c" :playing="indice === i" @click="tocarAcorde(c)" />
                <span v-if="i < acordes.length - 1" class="sequencia__seta" aria-hidden="true">→</span>
            </template>
        </div>
        <!-- #endregion -->

        <PlayerProgressao :id="progressao.id" :acordes="acordes" :sugerido="levadaSugerida(progressao)" />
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
    @apply wrap-anywhere text-titulo text-texto;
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
</style>
