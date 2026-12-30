<script setup lang="ts">
import { computed } from 'vue'
import { LoaderCircle, Metronome, Play, Repeat, Square } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import ControleBpm from '../../../componentes/ControleBpm.vue'
import GradeRitmo from '../../../componentes/GradeRitmo.vue'
import OpcaoBanda from '../../../componentes/OpcaoBanda.vue'
import SeletorRitmo from '../../../componentes/SeletorRitmo.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { RITMO_POR_ID, type IdRitmo } from '../../../compartilhado/ritmos'
import type { DictChord } from '../dados/acordes'
import { useEstadoDicionario } from '../dicionario.estado'

// #region Tocar uma progressão: os controles abrem ao tocar e continuam abertos depois de parar
const props = defineProps<{ id: string; acordes: readonly DictChord[]; sugerido: IdRitmo }>()
const { player } = useEstadoDicionario()
const preferencias = usePreferencias()

const ajuste = computed(() => player.ajusteDe(props.id, props.sugerido))
const aberta = computed(() => player.aberta.value === props.id)
const emUso = computed(() => player.emUso(props.id))
const tocando = computed(() => aberta.value && player.tocando.value)
const carregando = computed(() => aberta.value && player.preparando.value)
const bpm = computed({
    get: () => ajuste.value.bpm,
    set: (b) => player.definirBpm(props.id, props.sugerido, b),
})
const ritmo = computed({
    get: () => ajuste.value.ritmo,
    set: (r) => player.definirRitmo(props.id, props.sugerido, r),
})
/** A grade mostra a levada que soa; a pedida entra no próximo compasso. */
const naGrade = computed(() => RITMO_POR_ID[(tocando.value && player.soando.value) || ritmo.value])
const trocando = computed(() => tocando.value && naGrade.value.id !== ritmo.value)

/** Acorde de agora e o próximo, para acompanhar sem procurar o diagrama. */
const agora = computed(() => {
    const i = player.quadro.value.acorde
    if (!tocando.value || i < 0) return null
    const seguinte = props.acordes[i + 1] ?? (player.loop.value ? props.acordes[0] : undefined)
    const nome = (c?: DictChord) => (c ? preferencias.rotulo(c.name) : 'fim')
    return { atual: nome(props.acordes[i]), proximo: nome(seguinte) }
})
const alternar = () => (emUso.value ? player.parar() : void player.tocar(props.id, props.acordes, props.sugerido))
// #endregion
</script>

<template>
    <div class="player-progressao">
        <!-- #region Transporte e resumo -->
        <div class="player-progressao__linha">
            <Botao variante="primario" tamanho="sm" class="player-progressao__tocar" @click="alternar">
                <LoaderCircle v-if="carregando" class="player-progressao__girando" aria-hidden="true" />
                <Square v-else-if="tocando" fill="currentColor" aria-hidden="true" />
                <Play v-else fill="currentColor" aria-hidden="true" />
                {{ carregando ? 'Carregando…' : tocando ? 'Parar' : 'Tocar progressão' }}
            </Botao>
            <span v-if="agora" class="player-progressao__agora">
                <strong class="player-progressao__acorde">{{ agora.atual }}</strong> → {{ agora.proximo }}
            </span>
            <span v-else-if="!aberta" class="player-progressao__resumo">
                {{ RITMO_POR_ID[ritmo].nome }} · {{ bpm }} {{ player.unidadeDe(ritmo) }}
            </span>
            <slot name="acoes" />
        </div>
        <!-- #endregion -->

        <!-- #region Ajustes ao vivo -->
        <div v-if="aberta" class="player-progressao__ajustes">
            <ControleBpm v-model="bpm" class="player-progressao__bpm" :unidade="player.unidadeDe(ritmo)" />
            <SeletorRitmo v-model="ritmo" :sugerido="sugerido" />
            <p class="player-progressao__troca" role="status">
                {{ trocando ? `${RITMO_POR_ID[ritmo].nome} entra no próximo compasso` : '' }}
            </p>
            <GradeRitmo
                :ritmo="naGrade"
                :celula-atual="tocando ? player.quadro.value.celula : -1"
                :com-legenda="false"
            />
            <div class="player-progressao__linha" role="group" aria-label="O que soa">
                <Botao
                    tamanho="sm"
                    :ativo="player.loop.value"
                    :aria-pressed="player.loop.value"
                    @click="player.loop.value = !player.loop.value"
                >
                    <Repeat aria-hidden="true" />Repetir
                </Botao>
                <Botao
                    tamanho="sm"
                    :ativo="player.comClique.value"
                    :aria-pressed="player.comClique.value"
                    @click="player.alternarClique()"
                >
                    <Metronome aria-hidden="true" />Metrônomo
                </Botao>
                <OpcaoBanda :banda="player.banda" :tocando="tocando" />
            </div>
        </div>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Rodapé do cartão: tocar sempre à vista, ajustes abaixo */
.player-progressao {
    @apply mt-auto flex min-w-0 flex-col gap-3 border-t border-borda pt-3;
}
.player-progressao__linha {
    @apply flex flex-wrap items-center gap-x-3 gap-y-2;
}
/* Largura fixa: o botão não muda de tamanho entre Tocar, Carregando e Parar */
.player-progressao__tocar {
    @apply w-44 max-w-full;
}
.player-progressao__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.player-progressao__resumo {
    @apply text-legenda text-texto-3 tabular-nums;
}
.player-progressao__agora {
    @apply font-mono text-sm text-texto-2;
}
.player-progressao__acorde {
    @apply text-lg text-destaque;
}
.player-progressao__ajustes {
    @apply flex min-w-0 flex-col gap-3;
}
/* No cartão de meia coluna o rótulo largo não cabe: duas linhas, como no celular */
.player-progressao__bpm {
    @apply sm:grid-cols-[auto_minmax(0,1fr)_auto_auto];
}
.player-progressao__bpm :deep(.controle-bpm__rotulo) {
    @apply col-span-2;
}
.player-progressao__bpm :deep(.controle-bpm__faixa) {
    @apply col-span-1 max-sm:col-span-2;
}
.player-progressao__bpm :deep(.controle-bpm__valor) {
    @apply col-span-2 col-start-3 row-start-1 text-right;
}
@media (width < 19rem) {
    .player-progressao__bpm :deep(.controle-bpm__rotulo),
    .player-progressao__bpm :deep(.controle-bpm__valor) {
        @apply col-span-full col-start-1 text-left;
    }
    .player-progressao__bpm :deep(.controle-bpm__valor) {
        @apply row-start-2;
    }
}
/* Altura reservada: o aviso aparece sem empurrar a grade */
.player-progressao__troca {
    @apply -my-1 min-h-5 text-legenda text-destaque;
}
/* #endregion */
</style>
