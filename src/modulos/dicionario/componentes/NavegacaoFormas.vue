<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import type { UsoFormas } from '../formas.estado'

// #region Forma anterior/próxima, com setas do teclado, e atalho direto quando são poucas
const props = defineProps<{ formas: UsoFormas }>()
const { itens, atual, indice, mudar } = props.formas
const preferencias = usePreferencias()
const LISTA_MAXIMA = 10
const lista = computed(() => (itens.value.length <= LISTA_MAXIMA ? itens.value : []))
// #endregion
</script>

<template>
    <div
        class="navegacao-formas"
        role="group"
        aria-label="Formas no braço"
        @keydown.left.prevent="mudar(-1)"
        @keydown.right.prevent="mudar(1)"
    >
        <div class="navegacao-formas__linha">
            <Botao aria-label="Forma anterior" :aria-disabled="indice === 0" @click="mudar(-1)">
                <ChevronLeft aria-hidden="true" />
            </Botao>
            <p class="navegacao-formas__atual" aria-live="polite">
                <strong class="navegacao-formas__titulo">{{ preferencias.notar(atual?.titulo ?? '') }}</strong>
                <span class="navegacao-formas__conta">{{ indice + 1 }} de {{ itens.length }}</span>
            </p>
            <Botao aria-label="Próxima forma" :aria-disabled="indice === itens.length - 1" @click="mudar(1)">
                <ChevronRight aria-hidden="true" />
            </Botao>
        </div>
        <div v-if="lista.length > 1" class="navegacao-formas__lista">
            <Botao
                v-for="(f, i) in lista"
                :key="f.id"
                tamanho="sm"
                forma="pilula"
                :ativo="i === indice"
                :aria-pressed="i === indice"
                :aria-label="preferencias.notar(f.titulo)"
                @click="indice = i"
            >
                {{ preferencias.notar(f.curto) }}
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Setas nas pontas e nome no meio, sem pular ao trocar de forma */
.navegacao-formas {
    @apply flex flex-col items-center gap-3;
}
.navegacao-formas__linha {
    @apply grid w-full max-w-2xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3;
}
.navegacao-formas__linha [aria-disabled='true'] {
    @apply opacity-40;
}
.navegacao-formas__atual {
    @apply flex min-h-14 flex-col items-center justify-center text-center;
}
.navegacao-formas__titulo {
    @apply text-sm text-texto sm:text-base;
}
.navegacao-formas__conta {
    @apply text-legenda text-texto-3 tabular-nums;
}
.navegacao-formas__lista {
    @apply flex flex-wrap justify-center gap-2;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .navegacao-formas__linha {
        @apply grid-cols-[auto_auto] justify-between;
    }
    .navegacao-formas__atual {
        @apply order-first col-span-2;
    }
}
/* #endregion */
</style>
