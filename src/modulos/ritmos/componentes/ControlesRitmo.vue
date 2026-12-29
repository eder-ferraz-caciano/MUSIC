<script setup lang="ts">
import { computed } from 'vue'
import { Drum, Guitar, LoaderCircle, Metronome, Play, Square } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import type { Timbre } from '../../../compartilhado/audio'
import { navegarGrupoRadio } from '../../../compartilhado/navegacao-setas'
import type { UsoPlayerRitmo } from '../usePlayerRitmo'
import type { ModoRitmo } from '../ritmos.sincronia'
import AndamentoRitmo from './AndamentoRitmo.vue'

// #region Transporte, modo, o que soa e com qual instrumento
const props = defineProps<{ player: UsoPlayerRitmo }>()
const MODOS: { valor: ModoRitmo; rotulo: string }[] = [
    { valor: 'ouvir', rotulo: 'Ouvir' },
    { valor: 'toque-junto', rotulo: 'Toque junto' },
]
const TIMBRES_RITMO: { valor: Timbre; rotulo: string }[] = [
    { valor: 'nylon', rotulo: 'Nylon' },
    { valor: 'steel', rotulo: 'Aço' },
    { valor: 'electric', rotulo: 'Guitarra' },
]
const contagem = computed(() => props.player.quadro.value.contagem)
const rotuloTocar = computed(() => {
    if (props.player.preparando.value) return 'Carregando…'
    return props.player.tocando.value ? 'Parar' : 'Tocar'
})
/** Timbre de fora da lista (ex.: piano nos Ajustes): o Tab ainda entra no grupo. */
const timbreNaLista = computed(() => TIMBRES_RITMO.some((t) => t.valor === props.player.timbre.value))
// #endregion
</script>

<template>
    <div class="controles-ritmo">
        <div class="controles-ritmo__linha">
            <Botao variante="primario" class="controles-ritmo__tocar" @click="player.alternar()">
                <LoaderCircle v-if="player.preparando.value" class="controles-ritmo__girando" aria-hidden="true" />
                <Square v-else-if="player.tocando.value" aria-hidden="true" />
                <Play v-else aria-hidden="true" />
                {{ rotuloTocar }}
            </Botao>
            <div
                class="controles-ritmo__grupo"
                role="radiogroup"
                aria-label="Modo de estudo"
                @keydown="navegarGrupoRadio"
            >
                <Botao
                    v-for="m in MODOS"
                    :key="m.valor"
                    role="radio"
                    :ativo="player.modo.value === m.valor"
                    :aria-checked="player.modo.value === m.valor"
                    :tabindex="player.modo.value === m.valor ? 0 : -1"
                    @click="player.definirModo(m.valor)"
                >
                    {{ m.rotulo }}
                </Botao>
            </div>
            <p class="controles-ritmo__contagem" role="status">
                {{ contagem > 0 && player.tocando.value ? `Prepare-se… ${contagem}` : '' }}
            </p>
        </div>

        <AndamentoRitmo :player="player" />

        <div class="controles-ritmo__linha">
            <div class="controles-ritmo__grupo" role="group" aria-label="O que soa">
                <Botao
                    tamanho="sm"
                    :ativo="player.comViolao.value"
                    :aria-pressed="player.comViolao.value"
                    @click="player.alternarViolao()"
                >
                    <Guitar aria-hidden="true" />Violão
                </Botao>
                <Botao
                    tamanho="sm"
                    :ativo="player.comClique.value"
                    :aria-pressed="player.comClique.value"
                    @click="player.alternarClique()"
                >
                    <Metronome aria-hidden="true" />Metrônomo
                </Botao>
                <Botao
                    tamanho="sm"
                    :ativo="player.comBanda.value"
                    :aria-pressed="player.comBanda.value"
                    @click="player.alternarBanda()"
                >
                    <Drum aria-hidden="true" />Banda
                </Botao>
            </div>
            <div class="controles-ritmo__grupo" role="radiogroup" aria-label="Timbre" @keydown="navegarGrupoRadio">
                <Botao
                    v-for="(t, i) in TIMBRES_RITMO"
                    :key="t.valor"
                    tamanho="sm"
                    forma="pilula"
                    role="radio"
                    :ativo="player.timbre.value === t.valor"
                    :aria-checked="player.timbre.value === t.valor"
                    :tabindex="player.timbre.value === t.valor || (!timbreNaLista && i === 0) ? 0 : -1"
                    @click="player.definirTimbre(t.valor)"
                >
                    {{ t.rotulo }}
                </Botao>
            </div>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Linhas de controles; quebram sem rolar de lado no celular */
.controles-ritmo {
    @apply flex flex-col gap-4 border-t border-borda pt-4;
}
.controles-ritmo__linha {
    @apply flex flex-wrap items-center gap-x-6 gap-y-3;
}
.controles-ritmo__grupo {
    @apply flex flex-wrap gap-2;
}
/* Largura fixa: o botão não muda de tamanho entre Tocar, Carregando e Parar */
.controles-ritmo__tocar {
    @apply w-full sm:w-36;
}
.controles-ritmo__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.controles-ritmo__contagem {
    @apply min-h-6 font-display text-subtitulo text-destaque tabular-nums;
}
/* #endregion */
</style>
