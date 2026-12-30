<script setup lang="ts">
import { computed } from 'vue'
import { rotuloNota, usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { NOTE_NAMES } from '../../../../compartilhado/teoria'

// #region Dados
const { rotulo } = usePreferencias()

/** As 12 notas na notação do aluno; naturais trazem também o outro nome, F marca o meio-tom E→F. */
const notas = computed(() =>
    NOTE_NAMES.map((nome) => {
        const natural = nome.length === 1
        const [letra, solfejo] = [rotuloNota(nome, 'letras'), rotuloNota(nome, 'solfejo')]
        const escrito = rotulo(nome)
        return {
            nome,
            rotulo: natural ? `${escrito} (${escrito === letra ? solfejo : letra})` : escrito,
            natural,
            destaque: nome === 'F',
        }
    }),
)

// #endregion
</script>

<template>
    <ul class="notas-cromaticas" aria-label="As 12 notas">
        <li
            v-for="nota in notas"
            :key="nota.nome"
            class="nota-cromatica"
            :class="{
                'nota-cromatica--natural': nota.natural,
                'nota-cromatica--destaque': nota.destaque,
            }"
        >
            {{ nota.rotulo }}
        </li>
    </ul>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Lista das 12 notas (chips mono) */
.notas-cromaticas {
    @apply flex flex-wrap gap-2;
}
/* Sustenidos discretos; naturais em superfície elevada */
.nota-cromatica {
    @apply flex h-9 items-center rounded-full border border-borda px-3 font-mono text-legenda text-texto-3;
}
.nota-cromatica--natural {
    @apply bg-superficie-2 font-semibold text-texto;
}
/* Meio-tom E→F realçado com a marca */
.nota-cromatica--destaque {
    @apply border-marca/60 text-marca-clara;
}
/* #endregion */
</style>
