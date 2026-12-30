<script setup lang="ts">
import { LoaderCircle } from 'lucide-vue-next'
import { audio, META_TIMBRE, TIMBRES, type Timbre } from '../compartilhado/audio'
import { navegarGrupoRadio } from '../compartilhado/navegacao-setas'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import Botao from './Botao.vue'

// #region Escolha do som à vista em toda tela que toca; vale no app inteiro e fica salva
defineProps<{
    /** Som típico do estilo, marcado como sugestão (Ritmos). */
    tipico?: Timbre
}>()
const preferencias = usePreferencias()
// #endregion
</script>

<template>
    <div class="seletor-timbre" role="radiogroup" aria-label="Som do instrumento" @keydown="navegarGrupoRadio">
        <span class="seletor-timbre__rotulo" aria-hidden="true">
            Som
            <LoaderCircle v-if="audio.carregando.value" class="seletor-timbre__girando" />
        </span>
        <Botao
            v-for="t in TIMBRES"
            :key="t"
            tamanho="sm"
            forma="pilula"
            role="radio"
            :ativo="audio.timbreAtual.value === t"
            :aria-checked="audio.timbreAtual.value === t"
            :tabindex="audio.timbreAtual.value === t ? 0 : -1"
            @click="preferencias.escolherTimbre(t)"
        >
            {{ META_TIMBRE[t].curto }}{{ t === tipico ? ' · do estilo' : '' }}
        </Botao>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Rótulo e pílulas na mesma linha; no celular quebram, sem esconder nenhuma */
.seletor-timbre {
    @apply flex flex-wrap items-center gap-2;
}
.seletor-timbre__rotulo {
    @apply inline-flex items-center gap-1.5 text-sobretitulo text-texto-3 uppercase;
}
.seletor-timbre__girando {
    @apply h-3.5 w-3.5 animate-spin text-marca-clara motion-reduce:animate-none;
}
/* #endregion */
</style>
