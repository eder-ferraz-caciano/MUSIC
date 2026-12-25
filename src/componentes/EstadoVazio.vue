<script setup lang="ts">
import type { Component } from 'vue'

// #region Mensagem para listas sem resultado, com ilustração própria (braço em repouso)
defineProps<{ titulo: string; texto?: string; icone?: Component }>()
const CORDAS = [0, 1, 2, 3, 4, 5]
// #endregion
</script>

<template>
    <div class="estado-vazio" role="status">
        <!-- #region Ilustração: trecho do braço com cordas soltas, palheta pousada e o ícone do assunto -->
        <div class="estado-vazio__cena" aria-hidden="true">
            <svg class="estado-vazio__ilustracao" viewBox="0 0 220 110">
                <rect class="estado-vazio__braco" x="10" y="22" width="200" height="66" rx="6" />
                <line
                    v-for="t in [60, 110, 160]"
                    :key="t"
                    class="estado-vazio__traste"
                    :x1="t"
                    y1="22"
                    :x2="t"
                    y2="88"
                />
                <circle class="estado-vazio__marcador" cx="135" cy="55" r="4" />
                <line
                    v-for="c in CORDAS"
                    :key="c"
                    class="estado-vazio__corda"
                    x1="4"
                    :y1="28 + c * 10.8"
                    x2="216"
                    :y2="28 + c * 10.8"
                    :stroke-width="0.8 + (5 - c) * 0.25"
                />
                <path class="estado-vazio__palheta" d="M172 70c8-6 22-6 28 2 4 6-6 22-14 28-8-6-20-20-14-30z" />
            </svg>
            <span v-if="icone" class="estado-vazio__selo">
                <component :is="icone" class="estado-vazio__icone" />
            </span>
        </div>
        <!-- #endregion -->
        <p class="estado-vazio__titulo">{{ titulo }}</p>
        <p v-if="texto" class="estado-vazio__texto">{{ texto }}</p>
        <slot />
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Bloco centralizado com cena ilustrada */
.estado-vazio {
    @apply flex flex-col items-center gap-2 px-6 py-10 text-center;
}
.estado-vazio__cena {
    @apply relative mb-3 w-56 max-w-full;
}
.estado-vazio__ilustracao {
    @apply w-full;
}
.estado-vazio__braco {
    fill: var(--color-superficie-2);
}
.estado-vazio__traste {
    stroke: var(--color-borda-forte);
    stroke-width: 2;
}
.estado-vazio__marcador {
    fill: var(--color-borda-forte);
}
.estado-vazio__corda {
    stroke: var(--color-ocre-300);
    opacity: 0.7;
}
.estado-vazio__palheta {
    fill: var(--color-marca);
}
.estado-vazio__selo {
    @apply absolute -top-2 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full border border-borda bg-fundo;
}
.estado-vazio__icone {
    @apply size-5 text-marca;
}
.estado-vazio__titulo {
    @apply text-subtitulo text-texto;
}
.estado-vazio__texto {
    @apply max-w-sm text-corpo text-texto-3;
}
/* #endregion */
</style>
