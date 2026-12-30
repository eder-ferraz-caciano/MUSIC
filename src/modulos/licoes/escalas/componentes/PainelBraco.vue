<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import Botao from '../../../../componentes/Botao.vue'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import { estiloMatiz } from '../../../../compartilhado/tema/matizes'
import type { FretPosition } from '../../../../compartilhado/teoria'
import type { ScaleDef, ScaleShape } from '../escalas.dados'
import type { TeoriaEscala } from '../escalas.teoria'
import CartaoTeoria from './CartaoTeoria.vue'

// #region Entradas e eventos
const velocidadeMs = defineModel<number>('velocidade', { required: true })
defineProps<{
    escala: ScaleDef
    shape: ScaleShape
    rotuloTom: string
    casas: number
    notaTocando: FretPosition | null
    teoria: TeoriaEscala | null
}>()
const emit = defineEmits<{ tocar: [] }>()
// #endregion
</script>

<template>
    <Cartao
        :titulo="`${escala.name} — ${rotuloTom}`"
        :subtitulo="shape.name"
        class="painel-braco"
        :style="estiloMatiz(escala.matiz)"
    >
        <!-- #region Controles de reprodução -->
        <template #acoes>
            <div class="painel-braco__controles">
                <label for="escalas-velocidade" class="painel-braco__rotulo">Velocidade</label>
                <select id="escalas-velocidade" v-model="velocidadeMs" class="painel-braco__select">
                    <option :value="150">Rápido</option>
                    <option :value="300">Normal</option>
                    <option :value="600">Lento (Didático)</option>
                </select>
                <Botao variante="primario" @click="emit('tocar')">
                    <Play fill="currentColor" aria-hidden="true" />
                    Ouvir e Ver
                </Botao>
            </div>
        </template>
        <!-- #endregion -->

        <!-- #region Braço e teoria -->
        <BracoGuitarra
            :active-notes="shape.notes"
            :nome-da-casa="escala.nomeDaCasa"
            :frets="casas"
            :playing-note="notaTocando"
            :interactive-notes="true"
        />

        <CartaoTeoria v-if="teoria" :teoria="teoria" />
        <!-- #endregion -->
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Painel com leve tom radial no matiz da escala */
.painel-braco {
    @apply min-w-0;
    background-image: radial-gradient(
        120% 80% at 100% 0%,
        color-mix(in oklab, var(--matiz-500) 10%, transparent),
        transparent 60%
    );
}
/* #endregion */

/* #region Controles: rótulo visível + select + tocar */
.painel-braco__controles {
    @apply flex flex-wrap items-center gap-2;
}
.painel-braco__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.painel-braco__select {
    @apply transicao h-10 max-w-full min-w-0 cursor-pointer rounded-controle border border-borda bg-superficie-2 px-3 text-sm font-semibold text-texto hover:border-borda-forte focus:border-marca focus:outline-none;
}
/* #endregion */
</style>
