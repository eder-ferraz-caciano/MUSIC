<script setup lang="ts">
import { computed } from 'vue'
import { CURSOS, CURSOS_IDS } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import Cartao from '../../../componentes/Cartao.vue'

// #region Teclado e Vozes: só aparece para quem já concluiu alguma aula
const aprendizados = useAprendizados()
const cursos = computed(() => CURSOS_IDS.filter((c) => aprendizados.totalConcluidas(c)).map((c) => CURSOS[c]))
// #endregion
</script>

<template>
    <Cartao v-if="cursos.length" titulo="Aulas concluídas">
        <p v-for="c in cursos" :key="c.id" class="aulas-cursos__linha">
            <strong>{{ c.titulo }}</strong>: {{ aprendizados.totalConcluidas(c.id) }} de {{ c.aulas.length }} aulas.
        </p>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Uma linha por curso */
.aulas-cursos__linha {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
