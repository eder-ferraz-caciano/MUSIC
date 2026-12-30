<script setup lang="ts" generic="Id extends string | number">
import { navegarGrupoRadio } from '../compartilhado/navegacao-setas'
import Botao from './Botao.vue'

// #region Escolha única em pílulas, com o nome do grupo à vista
defineProps<{ rotulo: string; opcoes: readonly { id: Id; rotulo: string }[] }>()
const escolhida = defineModel<Id | undefined>({ required: true })
// #endregion
</script>

<template>
    <div class="seletor-opcoes" role="radiogroup" :aria-label="rotulo" @keydown="navegarGrupoRadio">
        <span class="seletor-opcoes__rotulo" aria-hidden="true">{{ rotulo }}</span>
        <Botao
            v-for="(o, i) in opcoes"
            :key="o.id"
            tamanho="sm"
            forma="pilula"
            role="radio"
            :ativo="escolhida === o.id"
            :aria-checked="escolhida === o.id"
            :tabindex="escolhida === o.id || (escolhida === undefined && i === 0) ? 0 : -1"
            @click="escolhida = o.id"
        >
            {{ o.rotulo }}
        </Botao>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Rótulo em cima das pílulas, que quebram linha */
.seletor-opcoes {
    @apply flex flex-wrap items-center gap-2;
}
.seletor-opcoes__rotulo {
    @apply w-full text-sobretitulo text-texto-3 uppercase;
}
/* #endregion */
</style>
