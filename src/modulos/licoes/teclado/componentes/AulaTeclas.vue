<script setup lang="ts">
import { ref } from 'vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { mod12 } from '../../../../compartilhado/teoria'
import Cartao from '../../../../componentes/Cartao.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import JogoAcheNota from './JogoAcheNota.vue'

// #region Aula 1: grupos de pretas como mapa, e o jogo
const preferencias = usePreferencias()
const todosOsDo: MarcasTeclado = { 60: { tom: 'nota' }, 72: { tom: 'nota' }, 84: { tom: 'nota' } }
const marcas = ref(todosOsDo)
/** Toque numa tecla acende todas as iguais: a oitava aparece sozinha. */
const acender = (midi: number) => {
    const iguais = [60, 72, 84].map((b) => b + mod12(midi)).filter((m) => m <= 84)
    marcas.value = Object.fromEntries(iguais.map((m) => [m, { tom: m === midi ? 'soando' : 'nota' } as const]))
}
// #endregion
</script>

<template>
    <Cartao
        titulo="As pretas são o seu mapa"
        subtitulo="Toque nas teclas: as de mesmo nome acendem juntas. No celular, arraste para o lado para ver todas."
    >
        <p class="aula-teclas__texto">
            {{
                preferencias.notar(
                    'As teclas pretas vêm em grupos de duas e de três. A branca logo à esquerda do grupo de duas é sempre {C}. A branca logo à esquerda do grupo de três é sempre {F}.',
                )
            }}
        </p>
        <TecladoPiano :marcas="marcas" rotulo="Teclado de duas oitavas" @tocar="acender" />
        <p class="aula-teclas__texto">
            {{
                preferencias.notar(
                    'Cada preta tem dois nomes: a que fica entre {C} e {D} é {C#} (um passo acima do primeiro) ou {Db} (um passo abaixo do segundo). O som é o mesmo.',
                )
            }}
        </p>
    </Cartao>
    <JogoAcheNota />
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Textos da aula */
.aula-teclas__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
