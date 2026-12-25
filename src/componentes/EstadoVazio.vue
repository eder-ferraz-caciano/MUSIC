<script setup lang="ts">
import type { Component } from 'vue'

// #region Mensagem para listas sem resultado, com ilustração própria (braço em repouso)
// `cena` escolhe o desenho: braço (padrão), metrônomo (ritmo) ou lupa (busca sem resultado)
withDefaults(
    defineProps<{
        titulo: string
        texto?: string
        icone?: Component
        cena?: 'braco' | 'metronomo' | 'lupa' | 'notas'
    }>(),
    {
        texto: undefined,
        icone: undefined,
        cena: 'braco',
    },
)
const CORDAS = [0, 1, 2, 3, 4, 5]
// #endregion
</script>

<template>
    <div class="estado-vazio" role="status">
        <!-- #region Ilustração: trecho do braço com cordas soltas, palheta pousada e o ícone do assunto -->
        <div class="estado-vazio__cena" aria-hidden="true">
            <svg v-if="cena === 'metronomo'" class="estado-vazio__ilustracao" viewBox="0 0 220 110">
                <path class="estado-vazio__braco" d="M88 100 L102 14 H118 L132 100 Z" />
                <line class="estado-vazio__traste" x1="80" y1="100" x2="140" y2="100" />
                <line class="estado-vazio__haste" x1="110" y1="92" x2="132" y2="24" />
                <rect
                    class="estado-vazio__palheta"
                    x="122"
                    y="44"
                    width="12"
                    height="8"
                    rx="2"
                    transform="rotate(18 128 48)"
                />
                <path class="estado-vazio__onda" d="M150 40q8 10 0 20M162 34q12 16 0 32" />
            </svg>
            <svg v-else-if="cena === 'notas'" class="estado-vazio__ilustracao" viewBox="0 0 220 110">
                <line
                    v-for="i in 5"
                    :key="i"
                    class="estado-vazio__corda"
                    x1="20"
                    :y1="30 + i * 10"
                    x2="200"
                    :y2="30 + i * 10"
                />
                <g v-for="(n, i) in [55, 45, 65]" :key="i">
                    <ellipse
                        class="estado-vazio__palheta"
                        :cx="70 + i * 40"
                        :cy="n + 8"
                        rx="8"
                        ry="6"
                        transform-origin="center"
                    />
                    <line class="estado-vazio__haste" :x1="78 + i * 40" :y1="n + 6" :x2="78 + i * 40" :y2="n - 26" />
                </g>
                <text class="estado-vazio__interrogacao" x="182" y="62">?</text>
            </svg>
            <svg v-else-if="cena === 'lupa'" class="estado-vazio__ilustracao" viewBox="0 0 220 110">
                <rect class="estado-vazio__braco" x="40" y="30" width="110" height="60" rx="6" />
                <line
                    v-for="c in CORDAS"
                    :key="c"
                    class="estado-vazio__corda"
                    x1="40"
                    :y1="38 + c * 9"
                    x2="150"
                    :y2="38 + c * 9"
                />
                <circle class="estado-vazio__lente" cx="150" cy="52" r="26" />
                <line class="estado-vazio__haste" x1="168" y1="72" x2="196" y2="100" />
            </svg>
            <svg v-else class="estado-vazio__ilustracao" viewBox="0 0 220 110">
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
.estado-vazio__haste {
    stroke: var(--color-marca);
    stroke-width: 5;
    stroke-linecap: round;
}
.estado-vazio__onda {
    fill: none;
    stroke: var(--color-ocre-300);
    stroke-width: 2.5;
    stroke-linecap: round;
}
.estado-vazio__interrogacao {
    @apply font-display text-3xl font-black;
    fill: var(--color-ocre-300);
}
.estado-vazio__lente {
    fill: color-mix(in oklab, var(--color-fundo) 60%, transparent);
    stroke: var(--color-marca);
    stroke-width: 5;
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
