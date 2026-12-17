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
    <div class="notas-cromaticas">
        <span
            v-for="nota in NOTAS"
            :key="nota.rotulo"
            class="nota-cromatica"
            :class="{
                'nota-cromatica--natural': nota.natural,
                'nota-cromatica--destaque': nota.destaque,
            }"
        >
            {{ nota.rotulo }}
        </span>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Lista das 12 notas */
.notas-cromaticas {
    @apply flex flex-wrap gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 p-6 font-mono text-sm shadow-inner;
}
/* Sustenidos em cinza; naturais em branco */
.nota-cromatica {
    @apply rounded bg-zinc-800 px-3 py-1 text-zinc-400;
}
.nota-cromatica--natural {
    @apply text-white;
}
.nota-cromatica--destaque {
    @apply border-l-2 border-purple-500;
}
/* #endregion */
</style>
