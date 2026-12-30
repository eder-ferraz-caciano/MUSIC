<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import { EXERCICIOS_DEDOS } from '../teclado.regras'
import MelodiaGuiada from './MelodiaGuiada.vue'

// #region Aula 2: postura, número dos dedos e cinco notas sem mover a mão
const preferencias = usePreferencias()
const escolhido = ref(EXERCICIOS_DEDOS[0]!.id)
const exercicio = computed(() => EXERCICIOS_DEDOS.find((e) => e.id === escolhido.value)!)
// #endregion
</script>

<template>
    <Cartao titulo="Antes de tocar">
        <ul class="aula-maos__lista">
            <li>Sente na ponta do banco, com os cotovelos na altura das teclas.</li>
            <li>Curve os dedos como se segurasse uma laranja: quem toca é a ponta.</li>
            <li>Pulso solto e reto. Se o ombro subir, pare e solte.</li>
            <li>Os dedos têm número, iguais nas duas mãos: 1 polegar, 2 indicador, 3 médio, 4 anelar, 5 mindinho.</li>
        </ul>
    </Cartao>
    <Cartao
        id="exercicio"
        titulo="Cinco dedos, cinco notas"
        subtitulo="A mão fica parada; cada dedo cuida de uma tecla."
    >
        <p class="aula-maos__texto">
            {{
                preferencias.notar(
                    'Na direita, o polegar fica no {C} central. Na esquerda, o mindinho fica no {C} de baixo. O número na tecla é o dedo.',
                )
            }}
        </p>
        <SeletorOpcoes v-model="escolhido" rotulo="Exercício" :opcoes="EXERCICIOS_DEDOS" />
        <MelodiaGuiada :notas="exercicio.notas" :bpm="72" />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Lista de postura e textos */
.aula-maos__lista {
    @apply flex max-w-prose list-disc flex-col gap-2 pl-5 text-corpo text-texto-2 marker:text-marca;
}
.aula-maos__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
