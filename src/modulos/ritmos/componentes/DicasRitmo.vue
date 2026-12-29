<script setup lang="ts">
import { computed } from 'vue'
import Cartao from '../../../componentes/Cartao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import type { Ritmo } from '../../../compartilhado/ritmos'
import { lateralizar } from '../../../compartilhado/texto'

// #region Como sentir e dicas da mão que bate (canhoto lê a mão trocada)
const props = defineProps<{ ritmo: Ritmo }>()
const preferencias = usePreferencias()
const dicas = computed(() => props.ritmo.dicas.map((d) => lateralizar(d, preferencias.canhoto)))
const titulo = computed(() => lateralizar('Mão direita', preferencias.canhoto))
// #endregion
</script>

<template>
    <Cartao variante="papel" :titulo="titulo">
        <p class="dicas-ritmo__sentir">{{ ritmo.sentir }}</p>
        <ol class="dicas-ritmo__lista">
            <li v-for="(d, i) in dicas" :key="d" class="dicas-ritmo__item">
                <span class="dicas-ritmo__numero" aria-hidden="true">{{ i + 1 }}</span>
                {{ d }}
            </li>
        </ol>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Folha do professor */
.dicas-ritmo__sentir {
    @apply font-serifa text-lg leading-snug text-tinta italic;
}
.dicas-ritmo__lista {
    @apply flex flex-col gap-3;
}
.dicas-ritmo__item {
    @apply grid grid-cols-[1.5rem_1fr] text-corpo text-tinta;
}
.dicas-ritmo__numero {
    @apply font-mono font-bold text-marca-escura;
}
/* #endregion */
</style>
