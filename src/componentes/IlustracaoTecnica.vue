<script setup lang="ts">
import { computed } from 'vue'
import type { IlustracaoTecnica } from '../modulos/trilha/trilha.dados'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import { lateralizar } from '../compartilhado/texto'

// #region Ilustrações autorais de técnica: um estilo só (o da mão de acorde), espelhadas no canhoto
const props = defineProps<{ tipo: IlustracaoTecnica }>()
const preferencias = usePreferencias()
const guitarra = computed(() => preferencias.instrumento === 'guitarra')
const LEGENDA: Record<IlustracaoTecnica, string> = {
    postura:
        'Sentado na ponta da cadeira, costas retas, instrumento apoiado na perna direita e braço levemente para cima.',
    palheta: 'Palheta entre a ponta do polegar e a lateral do indicador dobrado, só a pontinha para fora.',
    'palm-mute': 'Lateral da mão da palheta apoiada nas cordas, bem em cima da ponte.',
    bend: 'Dedos 1, 2 e 3 juntos na mesma corda: os três empurram para cima até a nota subir.',
}
// Rótulos ficam fora do SVG (em HTML), para nunca cortar nem espelhar ao contrário
const ROTULOS: Record<IlustracaoTecnica, string[]> = {
    postura: ['costas retas', 'braço do instrumento para cima', 'apoio na perna direita'],
    palheta: ['polegar por cima', 'indicador dobrado por baixo', 'só a ponta para fora'],
    'palm-mute': ['lateral da mão na ponte', 'palheta para baixo'],
    bend: ['três dedos na mesma corda', 'empurre para cima'],
}
const legenda = computed(() => lateralizar(LEGENDA[props.tipo], preferencias.canhoto))
const rotulos = computed(() => ROTULOS[props.tipo].map((r) => lateralizar(r, preferencias.canhoto)))
const CORDAS = [1, 2, 3, 4, 5, 6]
// #endregion
</script>

<template>
    <figure class="tecnica">
        <svg class="tecnica__svg" viewBox="0 0 300 170" role="img" :aria-label="legenda">
            <g :transform="preferencias.canhoto ? 'translate(300 0) scale(-1 1)' : undefined">
                <!-- #region Postura: pessoa sentada; corpo sólido para guitarra, redondo para violão -->
                <g v-if="tipo === 'postura'">
                    <line class="tecnica__linha" x1="30" y1="160" x2="270" y2="160" />
                    <path class="tecnica__linha" d="M95 124h80v8H95zM102 132v28M168 132v28" />
                    <circle class="tecnica__pele" cx="128" cy="36" r="15" />
                    <path class="tecnica__roupa" d="M116 54h24l8 70h-40z" />
                    <path class="tecnica__roupa" d="M112 120h52l6 40h-12l-6-28h-28z" />
                    <!-- Corpo no eixo do braço (inclinado): guitarra sólida com dois recortes; violão em 8 com boca -->
                    <g transform="translate(146 104) rotate(-24)">
                        <g v-if="guitarra">
                            <path
                                class="tecnica__madeira"
                                d="M-36 0C-36-22-14-26 0-18 8-14 14-27 25-25 31-23 27-12 21-8V8C27 12 31 23 25 25 14 27 8 14 0 18-14 26-36 22-36 0Z"
                            />
                            <rect class="tecnica__captador" x="-4" y="-9" width="5" height="18" rx="1.5" />
                            <rect class="tecnica__captador" x="6" y="-9" width="5" height="18" rx="1.5" />
                            <rect class="tecnica__ponte-corpo" x="-20" y="-8" width="5" height="16" rx="1" />
                        </g>
                        <g v-else>
                            <ellipse class="tecnica__madeira" cx="-14" cy="0" rx="22" ry="24" />
                            <ellipse class="tecnica__madeira" cx="13" cy="0" rx="16" ry="18" />
                            <circle class="tecnica__boca" cx="8" cy="0" r="6" />
                            <rect class="tecnica__ponte-corpo" x="-22" y="-7" width="4" height="14" rx="1" />
                        </g>
                    </g>
                    <line class="tecnica__braco-inst" x1="166" y1="94" x2="262" y2="52" />
                    <path class="tecnica__membro" d="M124 64c-10 22 4 36 28 40" />
                    <path class="tecnica__membro" d="M136 62c22 2 60-4 108-8" />
                    <circle class="tecnica__destaque" cx="246" cy="55" r="5" />
                </g>
                <!-- #endregion -->

                <!-- #region Palheta: polegar por cima, indicador dobrado por baixo -->
                <g v-else-if="tipo === 'palheta'">
                    <path
                        class="tecnica__pele"
                        d="M70 150c-14-30-8-70 20-88 22-14 56-12 76 4l-6 20c-20-8-44-8-60 4-14 12-16 34-8 60z"
                    />
                    <path
                        class="tecnica__pele tecnica__pele--sombra"
                        d="M108 92c16-14 48-18 70-6 10 6 10 16 2 20-18 2-44 4-64 0z"
                    />
                    <path class="tecnica__palheta" d="M176 98c14-6 30 0 34 12 3 10-10 24-20 28-8-10-20-24-14-40z" />
                    <path class="tecnica__pele" d="M100 82c26-20 64-22 88-6 6 6 2 14-6 14-26 0-52 4-74 6z" />
                    <path class="tecnica__unha" d="M168 76c8 0 16 4 18 10-6 2-14 2-20-2z" />
                </g>
                <!-- #endregion -->

                <!-- #region Palm mute: ponte com selas, cordas e a lateral da mão em cima dela -->
                <g v-else-if="tipo === 'palm-mute'">
                    <rect class="tecnica__madeira" x="20" y="40" width="260" height="96" rx="12" />
                    <rect class="tecnica__ponte" x="196" y="50" width="26" height="76" rx="4" />
                    <rect
                        v-for="c in CORDAS"
                        :key="'s' + c"
                        class="tecnica__sela"
                        x="202"
                        :y="52 + c * 10"
                        width="14"
                        height="5"
                        rx="1"
                    />
                    <line
                        v-for="c in CORDAS"
                        :key="c"
                        class="tecnica__corda"
                        x1="20"
                        :y1="54 + c * 10"
                        x2="230"
                        :y2="54 + c * 10"
                        :stroke-width="0.8 + c * 0.4"
                    />
                    <g transform="translate(-26 0)">
                        <path
                            class="tecnica__pele"
                            d="M178 18c20-6 42 4 46 22l4 92c-12 14-40 14-52 0z"
                            opacity="0.94"
                        />
                        <path class="tecnica__pele tecnica__pele--sombra" d="M196 44l6 88" />
                    </g>
                    <path class="tecnica__palheta" d="M144 96l-18 10 16 10z" />
                    <path class="tecnica__seta" d="M112 70v40m-7-8 7 8 7-8" />
                </g>
                <!-- #endregion -->

                <!-- #region Bend: braço em pé (como o diagrama), três dedos empurram a 3ª corda -->
                <g v-else>
                    <rect class="tecnica__madeira" x="90" y="6" width="120" height="158" />
                    <line
                        v-for="y in [46, 96, 146]"
                        :key="y"
                        class="tecnica__traste"
                        x1="90"
                        :y1="y"
                        x2="210"
                        :y2="y"
                    />
                    <line
                        v-for="c in CORDAS"
                        :key="c"
                        class="tecnica__corda"
                        :x1="100 + (6 - c) * 20"
                        y1="6"
                        :x2="100 + (6 - c) * 20"
                        y2="164"
                        :stroke-width="0.8 + c * 0.4"
                    />
                    <path
                        class="tecnica__corda tecnica__corda--puxada"
                        d="M160 6 L160 60 Q150 82 138 84 Q150 88 160 110 L160 164"
                    />
                    <path class="tecnica__pele" d="M200 60c22 0 40 14 40 40s-18 40-40 40h-30v-80z" />
                    <rect
                        v-for="(y, i) in [62, 84, 106]"
                        :key="y"
                        class="tecnica__dedo"
                        :x="138"
                        :y="y"
                        width="70"
                        height="18"
                        :rx="9"
                        :opacity="1 - i * 0.12"
                    />
                    <circle class="tecnica__destaque" cx="140" cy="84" r="9" />
                    <path class="tecnica__seta" d="M120 112V78m-7 8 7-8 7 8" />
                </g>
                <!-- #endregion -->
            </g>
        </svg>
        <ul class="tecnica__rotulos">
            <li v-for="r in rotulos" :key="r" class="tecnica__rotulo">{{ r }}</li>
        </ul>
        <figcaption class="tecnica__legenda">{{ legenda }}</figcaption>
    </figure>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Mesmo traço da mão de acorde: pele ocre, madeira escura, destaque na cor da marca */
.tecnica {
    @apply flex flex-col items-center gap-2;
}
.tecnica__svg {
    @apply w-full max-w-md;
}
.tecnica__rotulos {
    @apply flex flex-wrap justify-center gap-2;
}
.tecnica__rotulo {
    @apply rounded-full border border-borda px-2.5 py-0.5 font-mono text-[11px] text-texto-2;
}
.tecnica__legenda {
    @apply max-w-md text-center text-legenda text-texto-3;
}
.tecnica__linha {
    stroke: var(--color-pedra-400);
    stroke-width: 3;
    fill: none;
}
.tecnica__pele,
.tecnica__dedo {
    fill: var(--color-ocre-400);
}
.tecnica__pele--sombra {
    fill: var(--color-ocre-300);
    stroke: var(--color-ocre-300);
}
.tecnica__unha {
    fill: var(--color-ocre-300);
}
.tecnica__roupa {
    fill: var(--color-pedra-500);
}
.tecnica__madeira {
    fill: color-mix(in oklab, var(--color-barro-500) 70%, var(--color-superficie-2));
}
.tecnica__captador {
    fill: var(--color-pedra-300, var(--color-pedra-400));
}
.tecnica__ponte-corpo {
    fill: var(--color-pedra-500);
}
.tecnica__boca {
    fill: var(--color-fundo);
}
.tecnica__braco-inst {
    stroke: var(--color-barro-600);
    stroke-width: 10;
    stroke-linecap: round;
}
.tecnica__membro {
    stroke: var(--color-ocre-400);
    stroke-width: 9;
    stroke-linecap: round;
    fill: none;
}
.tecnica__ponte {
    fill: var(--color-pedra-500);
}
.tecnica__sela {
    fill: var(--color-pedra-400);
}
.tecnica__traste {
    stroke: var(--color-pedra-400);
    stroke-width: 2.5;
}
.tecnica__corda {
    stroke: var(--color-ocre-300);
    fill: none;
}
.tecnica__corda--puxada {
    stroke: var(--color-marca);
    stroke-width: 2.6;
}
.tecnica__palheta,
.tecnica__destaque {
    fill: var(--color-marca);
}
.tecnica__seta {
    stroke: var(--color-marca);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
}
/* #endregion */
</style>
