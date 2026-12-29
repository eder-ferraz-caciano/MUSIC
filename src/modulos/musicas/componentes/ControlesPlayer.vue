<script setup lang="ts">
import { ref } from 'vue'
import {
    Drum,
    LoaderCircle,
    Metronome,
    Pause,
    Play,
    Repeat,
    RotateCcw,
    SlidersHorizontal,
    Volume2,
} from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { VELOCIDADES } from '../musicas.player'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import SeletorLoop from './SeletorLoop.vue'

// #region Controles de transporte, velocidade, loop e acompanhamento
const props = defineProps<{ player: UsoPlayerMusica }>()

// No celular os controles viram rodapé fixo; velocidade e loop abrem sob demanda
const ajustesAbertos = ref(false)
function alternar() {
    if (props.player.tocando.value || props.player.preparando.value) return props.player.pausar()
    // Painel aberto cobriria a cifra no celular
    ajustesAbertos.value = false
    void props.player.tocar()
}
// #endregion
</script>

<template>
    <div class="controles">
        <div class="controles__transporte">
            <Botao variante="primario" @click="alternar">
                <LoaderCircle v-if="player.preparando.value" class="controles__girando" />
                <Pause v-else-if="player.tocando.value" />
                <Play v-else />
                {{ player.preparando.value ? 'Carregando…' : player.tocando.value ? 'Pausar' : 'Tocar' }}
            </Botao>
            <Botao variante="fantasma" aria-label="Voltar ao início" @click="player.voltarAoInicio()">
                <RotateCcw />
            </Botao>
            <Botao
                class="controles__extra"
                :class="{ 'controles__extra--aberto': ajustesAbertos }"
                :ativo="player.acompanhamento.value"
                :aria-pressed="player.acompanhamento.value"
                :disabled="player.modoMicrofone.value"
                @click="player.alternarAcompanhamento()"
            >
                <Volume2 />
                Violão
            </Botao>
            <Botao
                class="controles__extra"
                :class="{ 'controles__extra--aberto': ajustesAbertos }"
                :ativo="player.comBanda.value"
                :aria-pressed="player.comBanda.value"
                :disabled="player.modoMicrofone.value"
                @click="player.alternarBanda()"
            >
                <Drum />
                Banda
            </Botao>
            <Botao
                class="controles__extra"
                :class="{ 'controles__extra--aberto': ajustesAbertos }"
                :ativo="player.comClique.value"
                :aria-pressed="player.comClique.value"
                @click="player.alternarClique()"
            >
                <Metronome />
                Metrônomo
            </Botao>
            <Botao
                class="controles__abrir-ajustes"
                variante="fantasma"
                :aria-expanded="ajustesAbertos"
                :aria-label="`${ajustesAbertos ? 'Fechar' : 'Mais'}: violão, banda, metrônomo, velocidade e loop`"
                @click="ajustesAbertos = !ajustesAbertos"
            >
                <SlidersHorizontal />
                {{ ajustesAbertos ? 'Fechar' : 'Mais' }}
            </Botao>
            <span v-if="player.modoMicrofone.value" class="controles__aviso">
                Violão mudo enquanto o microfone ouve
            </span>
        </div>
        <div class="controles__ajustes" :class="{ 'controles__ajustes--aberto': ajustesAbertos }">
            <div class="controles__grupo" role="group" aria-label="Velocidade">
                <Botao
                    v-for="v in VELOCIDADES"
                    :key="v"
                    tamanho="sm"
                    :ativo="player.velocidade.value === v"
                    :aria-pressed="player.velocidade.value === v"
                    @click="player.definirVelocidade(v)"
                >
                    {{ v }}%
                </Botao>
                <span class="controles__bpm">{{ player.bpm.value }} bpm</span>
            </div>
            <div class="controles__grupo">
                <Repeat class="controles__icone" aria-hidden="true" />
                <SeletorLoop :player="player" />
            </div>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Linhas de controles */
.controles {
    @apply flex flex-col gap-3;
}
/* Celular: rodapé fixo acima da barra de navegação, para a cifra ficar na tela */
@media (width < 40rem) {
    .controles {
        @apply fixed inset-x-0 z-30 border-t border-borda bg-fundo/95 px-3 py-2 backdrop-blur-xl;
        bottom: calc(3.9rem + env(safe-area-inset-bottom));
    }
}
.controles__transporte {
    @apply flex flex-wrap items-center gap-2;
}
/* Celular: acompanhamento e banda ficam atrás do botão "Mais", sem barra que rola escondida */
.controles__extra {
    @apply max-sm:hidden;
}
.controles__extra--aberto {
    @apply max-sm:inline-flex;
}
.controles__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.controles__abrir-ajustes {
    @apply ml-auto sm:hidden;
}
.controles__ajustes {
    @apply hidden flex-wrap items-center gap-x-6 gap-y-3 sm:flex;
}
.controles__ajustes--aberto {
    @apply flex;
}
.controles__grupo {
    @apply flex flex-wrap items-center gap-2;
}
.controles__bpm {
    @apply text-legenda text-texto-3 tabular-nums;
}
.controles__aviso {
    @apply text-legenda text-texto-3;
}
.controles__icone {
    @apply h-4 w-4 text-texto-3;
}
/* #endregion */
</style>
