<script setup lang="ts">
import type { IlustracaoTecnica } from '../modulos/trilha/trilha.dados'

// #region Ilustrações autorais de técnica (traço simples, cores do tema)
defineProps<{ tipo: IlustracaoTecnica }>()
const LEGENDA: Record<IlustracaoTecnica, string> = {
    postura:
        'Sentado na ponta da cadeira, costas retas, instrumento apoiado na perna direita e braço levemente para cima.',
    palheta: 'Palheta entre o polegar e a lateral do indicador dobrado, só a pontinha para fora.',
    'palm-mute': 'Lateral da mão da palheta apoiada nas cordas, bem em cima da ponte.',
    bend: 'Três dedos juntos empurram a corda para cima até a nota subir.',
}
// #endregion
</script>

<template>
    <figure class="tecnica">
        <svg class="tecnica__svg" viewBox="0 0 240 160" role="img" :aria-label="LEGENDA[tipo]">
            <!-- #region Postura: pessoa sentada com o instrumento -->
            <g v-if="tipo === 'postura'">
                <line class="tecnica__chao" x1="20" y1="148" x2="220" y2="148" />
                <path class="tecnica__movel" d="M70 112h70v8H70zM76 120v28M134 120v28" />
                <circle class="tecnica__pele" cx="104" cy="34" r="13" />
                <path class="tecnica__corpo" d="M96 50h18l6 60H90z" />
                <path class="tecnica__corpo" d="M92 108h44l4 40h-10l-4-30H98z" />
                <ellipse class="tecnica__madeira" cx="124" cy="96" rx="26" ry="20" transform="rotate(-18 124 96)" />
                <circle class="tecnica__boca" cx="124" cy="96" r="6" />
                <line class="tecnica__braco-inst" x1="138" y1="88" x2="206" y2="58" />
                <path class="tecnica__braco" d="M100 60c-8 18 4 30 22 34M112 58c18 4 40 0 74 2" />
                <text class="tecnica__nota" x="18" y="24">costas retas</text>
                <text class="tecnica__nota" x="160" y="44">braço para cima</text>
            </g>
            <!-- #endregion -->

            <!-- #region Palheta: polegar sobre o indicador dobrado -->
            <g v-else-if="tipo === 'palheta'">
                <path
                    class="tecnica__pele"
                    d="M60 120c-10-30 0-60 30-70 20-6 46 0 60 14l-10 22c-14-8-30-10-42-4-10 6-12 20-6 32z"
                />
                <path class="tecnica__pele tecnica__pele--escura" d="M98 70c20-10 50-6 64 10 4 6 0 12-6 12H112z" />
                <path class="tecnica__palheta" d="M150 84c12-4 26 2 30 12 2 8-10 20-18 24-6-8-16-20-12-36z" />
                <text class="tecnica__nota" x="150" y="140">só a ponta para fora</text>
                <text class="tecnica__nota" x="20" y="34">polegar por cima</text>
            </g>
            <!-- #endregion -->

            <!-- #region Palm mute: mão apoiada na ponte -->
            <g v-else-if="tipo === 'palm-mute'">
                <rect class="tecnica__madeira" x="20" y="40" width="200" height="80" rx="10" />
                <rect class="tecnica__ponte" x="150" y="52" width="14" height="56" rx="3" />
                <line
                    v-for="i in 6"
                    :key="i"
                    class="tecnica__corda"
                    x1="20"
                    :y1="54 + i * 8"
                    x2="220"
                    :y2="54 + i * 8"
                />
                <path class="tecnica__pele" d="M128 30c18-4 34 2 40 14l4 70c-10 10-30 10-40 0z" opacity="0.92" />
                <path class="tecnica__palheta" d="M118 84l-14 8 12 8z" />
                <line class="tecnica__seta" x1="157" y1="140" x2="157" y2="124" />
                <text class="tecnica__nota" x="118" y="154">lateral da mão aqui</text>
            </g>
            <!-- #endregion -->

            <!-- #region Bend: dedos juntos empurram a corda para cima -->
            <g v-else>
                <rect class="tecnica__madeira" x="20" y="30" width="200" height="100" rx="6" />
                <line v-for="x in [70, 130, 190]" :key="x" class="tecnica__traste" :x1="x" y1="30" :x2="x" y2="130" />
                <line
                    v-for="i in 6"
                    :key="i"
                    class="tecnica__corda"
                    x1="20"
                    :y1="38 + i * 14"
                    x2="220"
                    :y2="38 + i * 14"
                />
                <path class="tecnica__corda tecnica__corda--puxada" d="M20 94 L150 94 Q160 80 175 80 L220 94" />
                <circle class="tecnica__pele" cx="100" cy="98" r="9" />
                <circle class="tecnica__pele" cx="128" cy="96" r="9" />
                <circle class="tecnica__ponta" cx="160" cy="82" r="10" />
                <line class="tecnica__seta" x1="160" y1="118" x2="160" y2="96" />
                <text class="tecnica__nota" x="30" y="150">dedos 1 e 2 ajudam o 3 a empurrar</text>
            </g>
            <!-- #endregion -->
        </svg>
        <figcaption class="tecnica__legenda">{{ LEGENDA[tipo] }}</figcaption>
    </figure>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Traço quente: pele em ocre, madeira escura, destaque na cor da marca */
.tecnica {
    @apply flex flex-col items-center gap-2;
}
.tecnica__svg {
    @apply w-full max-w-sm;
}
.tecnica__legenda {
    @apply max-w-sm text-center text-legenda text-texto-3;
}
.tecnica__chao,
.tecnica__movel {
    stroke: var(--color-pedra-400);
    stroke-width: 3;
    fill: none;
}
.tecnica__pele {
    fill: var(--color-ocre-400);
}
.tecnica__pele--escura {
    fill: var(--color-ocre-300);
}
.tecnica__corpo {
    fill: var(--color-rio-400, var(--color-pedra-500));
}
.tecnica__madeira {
    fill: var(--color-superficie-3, var(--color-superficie-2));
}
.tecnica__boca {
    fill: var(--color-fundo);
}
.tecnica__braco-inst {
    stroke: var(--color-superficie-3, var(--color-superficie-2));
    stroke-width: 9;
    stroke-linecap: round;
}
.tecnica__braco {
    stroke: var(--color-ocre-400);
    stroke-width: 7;
    stroke-linecap: round;
    fill: none;
}
.tecnica__ponte {
    fill: var(--color-pedra-400);
}
.tecnica__traste {
    stroke: var(--color-pedra-400);
    stroke-width: 2;
}
.tecnica__corda {
    stroke: var(--color-ocre-300);
    stroke-width: 1.4;
    fill: none;
}
.tecnica__corda--puxada {
    stroke: var(--color-marca);
    stroke-width: 2.2;
}
.tecnica__palheta,
.tecnica__ponta {
    fill: var(--color-marca);
}
.tecnica__seta {
    stroke: var(--color-marca);
    stroke-width: 2.5;
    marker-end: none;
}
.tecnica__nota {
    @apply font-mono text-[10px];
    fill: var(--color-texto-2);
}
/* #endregion */
</style>
