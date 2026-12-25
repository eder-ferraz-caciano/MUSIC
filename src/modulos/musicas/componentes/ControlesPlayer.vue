<script setup lang="ts">
import { Drum, Pause, Play, Repeat, RotateCcw, Volume2 } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { VELOCIDADES } from '../musicas.player'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import SeletorLoop from './SeletorLoop.vue'

// #region Controles de transporte, velocidade, loop e acompanhamento
const props = defineProps<{ player: UsoPlayerMusica }>()

const alternar = () => (props.player.tocando.value ? props.player.pausar() : props.player.tocar())
// #endregion
</script>

<template>
    <div class="controles">
        <div class="controles__transporte">
            <Botao variante="primario" :aria-label="player.tocando.value ? 'Pausar' : 'Tocar'" @click="alternar">
                <Pause v-if="player.tocando.value" />
                <Play v-else />
                {{ player.tocando.value ? 'Pausar' : 'Tocar' }}
            </Botao>
            <Botao variante="fantasma" aria-label="Voltar ao início" @click="player.voltarAoInicio()">
                <RotateCcw />
            </Botao>
            <Botao
                :ativo="player.acompanhamento.value"
                :aria-pressed="player.acompanhamento.value"
                :disabled="player.modoMicrofone.value"
                @click="player.alternarAcompanhamento()"
            >
                <Volume2 />
                Acompanhamento
            </Botao>
            <Botao
                :ativo="player.comBanda.value"
                :aria-pressed="player.comBanda.value"
                :disabled="player.modoMicrofone.value"
                @click="player.alternarBanda()"
            >
                <Drum />
                Banda
            </Botao>
            <span v-if="player.modoMicrofone.value" class="controles__aviso">
                Acompanhamento mudo enquanto o microfone ouve
            </span>
        </div>
        <div class="controles__ajustes">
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
.controles__transporte {
    @apply flex flex-wrap items-center gap-2;
}
.controles__ajustes {
    @apply flex flex-wrap items-center gap-x-6 gap-y-3;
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
