<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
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
import { audio } from '../../../compartilhado/audio'
import Botao from '../../../componentes/Botao.vue'
import { VELOCIDADES } from '../musicas.player'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import SeletorLoop from './SeletorLoop.vue'

// #region Controles de transporte, velocidade, loop e acompanhamento
const props = defineProps<{ player: UsoPlayerMusica }>()

// No celular os controles viram rodapé fixo; velocidade e loop abrem sob demanda
const ajustesAbertos = ref(false)
const raiz = useTemplateRef<HTMLElement>('raiz')
/** Esc fecha o "Mais" e devolve o foco ao botão que o abriu. */
function fecharAjustes() {
    if (!ajustesAbertos.value) return
    ajustesAbertos.value = false
    raiz.value?.querySelector<HTMLElement>('.controles__abrir-ajustes')?.focus()
}
function alternar() {
    if (props.player.tocando.value || props.player.preparando.value) return props.player.pausar()
    // Painel aberto cobriria a cifra no celular
    ajustesAbertos.value = false
    void props.player.tocar()
}
// #endregion
</script>

<template>
    <div ref="raiz" class="controles" @keydown.esc="fecharAjustes">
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
                Instrumento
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
                :aria-label="`${ajustesAbertos ? 'Fechar' : 'Mais'}: instrumento, banda, metrônomo, velocidade e loop`"
                @click="ajustesAbertos = !ajustesAbertos"
            >
                <SlidersHorizontal />
                {{ ajustesAbertos ? 'Fechar' : 'Mais' }}
            </Botao>
            <span
                v-if="player.comBanda.value && audio.bandaIncompleta.value"
                class="controles__aviso controles__aviso--banda"
            >
                Parte da banda não carregou. Desligue e ligue a Banda para tentar de novo.
            </span>
            <span v-if="player.modoMicrofone.value" class="controles__aviso">
                Instrumento mudo enquanto o microfone ouve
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
    @apply flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6;
}
/* Tela estreita ou baixa: rodapé fixo, para tocar/pausar e a cifra ficarem na tela */
@media (width < 40rem) or (height < 40rem) {
    .controles {
        @apply fixed inset-x-0 z-30 max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain border-t border-borda bg-fundo/95 px-3 py-2 backdrop-blur-xl;
        bottom: 0;
    }
}
/* Até 48rem a barra de navegação ocupa o rodapé: os controles ficam acima dela */
@media (width < 40rem) or ((height < 40rem) and (width < 48rem)) {
    .controles {
        bottom: calc(3.9rem + env(safe-area-inset-bottom));
    }
}
.controles__transporte {
    @apply flex flex-wrap items-center gap-2;
}
.controles__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.controles__abrir-ajustes {
    @apply ml-auto hidden;
}
.controles__ajustes {
    @apply flex flex-wrap items-center gap-x-6 gap-y-3;
}
/* No rodapé fixo, violão, banda, velocidade e loop ficam atrás do botão "Mais" */
@media (width < 40rem) or (height < 40rem) {
    .controles__extra:not(.controles__extra--aberto),
    .controles__ajustes:not(.controles__ajustes--aberto) {
        @apply hidden;
    }
    .controles__abrir-ajustes {
        @apply inline-flex;
    }
}
.controles__grupo {
    @apply flex flex-wrap items-center gap-2;
}
.controles__bpm {
    @apply text-legenda text-texto-3 tabular-nums;
}
.controles__aviso--banda {
    @apply w-full sm:w-auto;
}
.controles__aviso {
    @apply text-legenda text-texto-3;
}
.controles__icone {
    @apply h-4 w-4 text-texto-3;
}
/* #endregion */
</style>
