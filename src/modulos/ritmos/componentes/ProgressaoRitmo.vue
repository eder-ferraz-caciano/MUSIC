<script setup lang="ts">
import { computed } from 'vue'
import { usePedidoSom } from '../../../compartilhado/pedido-som'
import Cartao from '../../../componentes/Cartao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import { audio } from '../../../compartilhado/audio'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import type { Ritmo } from '../../../compartilhado/ritmos'
import { chordById, type DictChord } from '../../dicionario/dados/acordes'

// #region Progressão típica: a sequência com o acorde da vez e os diagramas para montar a mão
const props = defineProps<{ ritmo: Ritmo; atual: number; tocando: boolean }>()
const preferencias = usePreferencias()
const sequencia = computed(() => props.ritmo.progressao.acordes.map((id) => chordById[id]!))
const diagramas = computed(() => [...new Set(sequencia.value)])
const daVez = computed(() => (props.tocando ? sequencia.value[props.atual] : undefined))
const duracao = computed(() => {
    const n = props.ritmo.progressao.compassosPorAcorde
    return n === 1 ? 'um compasso para cada acorde' : `${n} compassos para cada acorde`
})

const som = usePedidoSom()
/** Toque no diagrama ouve o acorde (só parado, para não atropelar a levada). */
async function ouvir(c: DictChord) {
    if (props.tocando) return
    if (!(await som.ligar())) return
    audio.tocarAcorde(c.positions.map((p) => audio.notaDaCasa(p.string, p.fret)))
}
// #endregion
</script>

<template>
    <Cartao titulo="Progressão típica" :subtitulo="`${ritmo.progressao.descricao} · ${duracao}`">
        <ol class="progressao-ritmo__sequencia">
            <li
                v-for="(c, i) in sequencia"
                :key="i"
                class="progressao-ritmo__acorde"
                :class="{ 'progressao-ritmo__acorde--atual': tocando && i === atual }"
                :aria-current="tocando && i === atual ? 'step' : undefined"
            >
                {{ preferencias.rotulo(c.name) }}
            </li>
        </ol>
        <div class="progressao-ritmo__diagramas">
            <DiagramaAcorde
                v-for="c in diagramas"
                :key="c.id"
                class="progressao-ritmo__diagrama"
                :chord="c"
                :playing="c === daVez"
                @click="ouvir(c)"
            />
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Sequência em quatro colunas (o blues de 12 compassos fica em três linhas) */
.progressao-ritmo__sequencia {
    @apply grid grid-cols-4 gap-2;
}
.progressao-ritmo__acorde {
    @apply transicao flex h-11 min-w-0 items-center justify-center rounded-controle border border-borda bg-superficie-2 px-1 font-mono text-base text-texto-2;
}
.progressao-ritmo__acorde--atual {
    @apply border-destaque bg-destaque/20 text-destaque;
}
.progressao-ritmo__diagramas {
    @apply grid grid-cols-2 gap-3 sm:grid-cols-4;
}
.progressao-ritmo__diagrama {
    @apply w-full;
}
/* #endregion */
</style>
