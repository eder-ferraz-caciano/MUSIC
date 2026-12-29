<script setup lang="ts">
import { computed, useId } from 'vue'
import { Minus, Plus } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { BPM_MAX, BPM_MIN } from '../../../compartilhado/metronomo-calculo'
import { navegarGrupoRadio } from '../../../compartilhado/navegacao-setas'
import { compassosPorDegrau } from '../../../compartilhado/ritmos'
import type { UsoPlayerRitmo } from '../usePlayerRitmo'

// #region Andamento escolhido e, no "toque junto", de onde o treino parte
const props = defineProps<{ player: UsoPlayerRitmo }>()
const id = useId()
const INICIOS = [0.5, 0.6, 0.75] as const
const unidade = computed(() => (props.player.ritmo.compasso === '6/8' ? 'colcheias/min' : 'bpm'))
const junto = computed(() => props.player.modo.value === 'toque-junto')
const bpm = computed({ get: () => props.player.bpm.value, set: (b) => props.player.definirBpm(b) })
/** No treino mostra o andamento que soa; no ouvir ele é o próprio controle. */
const agora = computed(() => (junto.value && props.player.tocando.value ? props.player.bpmAtual.value : bpm.value))
// #endregion
</script>

<template>
    <div class="andamento">
        <div class="andamento__linha">
            <label :for="id" class="andamento__rotulo">{{ junto ? 'Chegar em' : 'Andamento' }}</label>
            <Botao tamanho="sm" :aria-label="`Diminuir 2 ${unidade}`" @click="bpm -= 2"><Minus /></Botao>
            <input
                :id="id"
                v-model.number="bpm"
                class="andamento__controle"
                type="range"
                :min="BPM_MIN"
                :max="BPM_MAX"
                :aria-valuetext="`${bpm} ${unidade}`"
            />
            <Botao tamanho="sm" :aria-label="`Aumentar 2 ${unidade}`" @click="bpm += 2"><Plus /></Botao>
            <span class="andamento__valor">{{ bpm }} {{ unidade }}</span>
        </div>
        <div v-if="junto" class="andamento__treino">
            <span :id="`${id}-inicio`" class="andamento__rotulo">Começar em</span>
            <div
                class="andamento__inicios"
                role="radiogroup"
                :aria-labelledby="`${id}-inicio`"
                @keydown="navegarGrupoRadio"
            >
                <Botao
                    v-for="p in INICIOS"
                    :key="p"
                    tamanho="sm"
                    forma="pilula"
                    role="radio"
                    :ativo="player.inicio.value === p"
                    :aria-checked="player.inicio.value === p"
                    :tabindex="player.inicio.value === p ? 0 : -1"
                    @click="player.definirInicio(p)"
                >
                    {{ p * 100 }}%
                </Botao>
            </div>
            <p class="andamento__texto">
                <template v-if="player.tocando.value">
                    <template v-if="agora >= bpm">Você chegou: </template>
                    <template v-else>Agora: </template>
                    <strong class="andamento__agora">{{ agora }}</strong>
                    <template v-if="agora < bpm"> → {{ bpm }}</template> {{ unidade }}
                </template>
                <template v-else>
                    Sobe 4 {{ unidade }} a cada {{ compassosPorDegrau(player.ritmo) }} compassos. Desligue o violão para
                    tocar sozinho.
                </template>
            </p>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Controle de andamento */
.andamento {
    @apply flex flex-col gap-3;
}
.andamento__linha {
    @apply grid grid-cols-[auto_minmax(0,1fr)_auto_2.75rem] items-center gap-x-3 gap-y-2 sm:justify-start sm:grid-cols-[6rem_auto_minmax(0,20rem)_auto_auto];
}
/* Celular: rótulo e valor dividem a primeira linha, o controle ocupa a segunda */
.andamento__rotulo {
    @apply text-legenda font-semibold text-texto-2 max-sm:col-span-2;
}
.andamento__controle {
    @apply h-9 w-full min-w-0 cursor-pointer accent-marca max-sm:col-span-2;
}
.andamento__valor {
    @apply font-mono text-sm whitespace-nowrap text-destaque tabular-nums max-sm:col-span-2 max-sm:col-start-3 max-sm:row-start-1 max-sm:text-right;
}
.andamento__treino {
    @apply flex flex-wrap items-center gap-x-3 gap-y-2;
}
.andamento__inicios {
    @apply flex gap-2;
}
.andamento__texto {
    @apply text-legenda text-texto-2 tabular-nums;
}
.andamento__agora {
    @apply text-base text-destaque;
}
/* #endregion */
</style>
