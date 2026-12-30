<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { sortearAlvo } from '../vozes.regras'
import Cartao from '../../../../componentes/Cartao.vue'
import CantarAlvo from './CantarAlvo.vue'
import SeletorNaipe from './SeletorNaipe.vue'

// #region Aula 2: cinco notas da região confortável da pessoa
const TOTAL = 5
const aprendizados = useAprendizados()
const naipe = computed(() => aprendizados.dados.voz.naipe)
const feitas = ref(0)
// #endregion
</script>

<template>
    <Cartao titulo="Escute antes de cantar">
        <ol class="aula-afinacao__passos">
            <li>Ouça a nota até o fim, em silêncio.</li>
            <li>Imagine a nota dentro da cabeça.</li>
            <li>Cante em “u”, baixinho, e só depois abra para “a”.</li>
        </ol>
        <p class="aula-afinacao__texto">
            Subiu ou desceu para achar a nota? É normal: escorregue devagar até o ponteiro chegar ao meio. Com o tempo,
            você ataca direto nela.
        </p>
    </Cartao>
    <Cartao id="exercicio" titulo="Cante e sustente" subtitulo="Segure cada nota afinada por um segundo e meio.">
        <SeletorNaipe @click="feitas = 0" />
        <CantarAlvo
            v-if="naipe"
            :key="naipe"
            v-model:feitas="feitas"
            :total="TOTAL"
            :sortear="(anterior) => sortearAlvo(Math.random, naipe!, anterior)"
        />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Passos e texto */
.aula-afinacao__passos {
    @apply flex max-w-prose list-decimal flex-col gap-2 pl-5 text-corpo text-texto-2 marker:font-mono marker:text-marca;
}
.aula-afinacao__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
