<script setup lang="ts">
// #region Dados

/** As 12 notas; naturais ganham nome em português, F marca o meio-tom E→F. */
const NOTAS: { rotulo: string; natural: boolean; destaque?: boolean }[] = [
    { rotulo: 'C (Dó)', natural: true },
    { rotulo: 'C#', natural: false },
    { rotulo: 'D (Ré)', natural: true },
    { rotulo: 'D#', natural: false },
    { rotulo: 'E (Mi)', natural: true },
    { rotulo: 'F (Fá)', natural: true, destaque: true },
    { rotulo: 'F#', natural: false },
    { rotulo: 'G (Sol)', natural: true },
    { rotulo: 'G#', natural: false },
    { rotulo: 'A (Lá)', natural: true },
    { rotulo: 'A#', natural: false },
    { rotulo: 'B (Si)', natural: true },
]

// #endregion
</script>

<template>
    <ul class="notas-cromaticas" aria-label="As 12 notas">
        <li
            v-for="nota in NOTAS"
            :key="nota.rotulo"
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
