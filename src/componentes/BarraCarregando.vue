<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'

// #region Rede lenta: a tela pedida ainda está baixando (nada aparece se ela abre logo)
const ATRASO_MS = 200
const abrindo = ref(false)
let relogio: ReturnType<typeof setTimeout> | undefined
const encerrar = () => {
    clearTimeout(relogio)
    abrindo.value = false
}
const roteador = useRouter()
const desligar = [
    roteador.beforeEach(() => {
        encerrar()
        relogio = setTimeout(() => (abrindo.value = true), ATRASO_MS)
    }),
    roteador.afterEach(encerrar),
    roteador.onError(encerrar),
]
onBeforeUnmount(() => {
    encerrar()
    desligar.forEach((d) => d())
})
// #endregion
</script>

<template>
    <div class="barra-carregando" role="status">
        <p v-if="abrindo" class="barra-carregando__texto">Abrindo…</p>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Etiqueta no alto, sobre o menu, sem receber toque */
.barra-carregando {
    @apply pointer-events-none fixed inset-x-0 top-2 z-[60] flex justify-center;
}
.barra-carregando__texto {
    @apply animate-pulse rounded-full border border-marca/60 bg-superficie-2 px-4 py-2 text-legenda font-semibold text-marca-clara shadow-elevada motion-reduce:animate-none;
}
/* #endregion */
</style>
