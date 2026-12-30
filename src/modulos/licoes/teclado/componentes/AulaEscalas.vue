<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import {
    ESCALA_MAIOR,
    escalaComDedos,
    nomearNoTom,
    TONS_MAIORES,
    type Mao,
    type TomMaior,
} from '../../../../compartilhado/teoria'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import MelodiaGuiada from './MelodiaGuiada.vue'

// #region Aula 6: escala maior subindo e descendo, com o dedo de cada tecla
const preferencias = usePreferencias()
const tom = ref<TomMaior>('C')
const mao = ref<Mao>('direita')
const notas = computed(() => {
    const sobe = escalaComDedos(tom.value, mao.value).map((n) => ({ ...n, tempos: 1 }))
    return [...sobe, ...sobe.slice(0, -1).reverse()]
})
const nomePc = computed(() => nomearNoTom(tom.value, ESCALA_MAIOR))
const nomear = (midi: number) => nomePc.value(midi % 12)
// #endregion
</script>

<template>
    <Cartao id="exercicio" titulo="Escala maior" subtitulo="Uma oitava, subindo e descendo, uma mão de cada vez.">
        <p class="aula-escalas__texto">
            São oito notas e só cinco dedos. O segredo é passar o polegar por baixo da mão, ou outro dedo por cima dele,
            sem torcer o pulso. O polegar cai sempre em tecla branca.
        </p>
        <SeletorOpcoes
            v-model="tom"
            rotulo="Tom"
            :opcoes="TONS_MAIORES.map((t) => ({ id: t, rotulo: preferencias.rotulo(t) }))"
        />
        <SeletorOpcoes
            v-model="mao"
            rotulo="Mão"
            :opcoes="[
                { id: 'direita', rotulo: 'Direita' },
                { id: 'esquerda', rotulo: 'Esquerda' },
            ]"
        />
        <MelodiaGuiada :notas="notas" :bpm="72" :nomear="nomear" />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Texto da aula */
.aula-escalas__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
