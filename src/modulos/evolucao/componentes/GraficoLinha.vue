<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { topoDoEixo } from '../evolucao'

// #region Linha de uma série (um valor por dia), com dica ao passar o mouse e tabela
const props = defineProps<{
    pontos: readonly { data: string; valor: number }[]
    unidade: string
    rotulo: string
    /** Topo fixo do eixo (ex.: 100 para porcentagem); sem ele, ajusta aos dados. */
    maximoFixo?: number
}>()
// Largura real do contêiner: o SVG não é encolhido, então o texto fica sempre com 12 px
const caixa = ref<HTMLElement | null>(null)
const largura = ref(600)
const A = 200
const M = { topo: 28, dir: 16, base: 28, esq: 40 }
const foco = ref<number | null>(null)
let observador: ResizeObserver | null = null
onMounted(() => {
    if (!caixa.value || typeof ResizeObserver === 'undefined') return
    observador = new ResizeObserver(([e]) => (largura.value = Math.max(280, Math.round(e!.contentRect.width))))
    observador.observe(caixa.value)
})
onBeforeUnmount(() => observador?.disconnect())
const L = computed(() => largura.value)

const maximo = computed(() =>
    topoDoEixo(
        props.pontos.map((p) => p.valor),
        props.maximoFixo,
    ),
)
const x = (i: number) =>
    M.esq +
    (props.pontos.length < 2
        ? (L.value - M.esq - M.dir) / 2
        : (i * (L.value - M.esq - M.dir)) / (props.pontos.length - 1))
const y = (v: number) => A - M.base - (v / maximo.value) * (A - M.topo - M.base)
const caminho = computed(() => props.pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.valor)}`).join(' '))
const grade = computed(() => [0, 0.5, 1].map((f) => Math.round(f * maximo.value)))
const curta = (d: string) => d.slice(8, 10) + '/' + d.slice(5, 7)
// #endregion
</script>

<template>
    <figure ref="caixa" class="grafico">
        <svg :viewBox="`0 0 ${L} ${A}`" class="grafico__svg" role="img" :aria-label="rotulo" @mouseleave="foco = null">
            <text :x="M.esq - 6" :y="12" class="grafico__eixo" text-anchor="start">{{ unidade }}</text>
            <g v-for="g in grade" :key="g">
                <line :x1="M.esq" :x2="L - M.dir" :y1="y(g)" :y2="y(g)" class="grafico__grade" />
                <text :x="M.esq - 6" :y="y(g) + 4" class="grafico__eixo" text-anchor="end">{{ g }}</text>
            </g>
            <path :d="caminho" class="grafico__linha" />
            <g v-for="(p, i) in pontos" :key="p.data">
                <rect
                    :x="x(i) - 14"
                    :y="M.topo"
                    width="28"
                    :height="A - M.topo - M.base"
                    class="grafico__alvo"
                    @mouseenter="foco = i"
                    @click="foco = foco === i ? null : i"
                />
                <circle :cx="x(i)" :cy="y(p.valor)" :r="foco === i ? 6 : 4" class="grafico__ponto" />
                <text
                    v-if="i === 0 || i === pontos.length - 1"
                    :x="x(i)"
                    :y="A - 8"
                    class="grafico__eixo"
                    text-anchor="middle"
                >
                    {{ curta(p.data) }}
                </text>
            </g>
            <g v-if="foco !== null" class="grafico__dica">
                <line :x1="x(foco)" :x2="x(foco)" :y1="M.topo" :y2="A - M.base" class="grafico__mira" />
                <text
                    :x="Math.min(Math.max(x(foco), 90), L - 90)"
                    :y="M.topo - 10"
                    text-anchor="middle"
                    class="grafico__valor"
                >
                    {{ curta(pontos[foco]!.data) }} · {{ pontos[foco]!.valor }} {{ unidade }}
                </text>
            </g>
        </svg>
        <details class="grafico__tabela">
            <summary>Ver em tabela</summary>
            <table>
                <tr v-for="p in pontos" :key="p.data">
                    <td>{{ curta(p.data) }}</td>
                    <td>{{ p.valor }} {{ unidade }}</td>
                </tr>
            </table>
        </details>
    </figure>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Marcas finas, grade discreta, texto nas tintas do tema */
.grafico__svg {
    @apply w-full overflow-visible;
}
.grafico__grade {
    stroke: var(--color-borda);
}
.grafico__eixo {
    @apply font-mono text-[12px];
    fill: var(--color-texto-3);
}
.grafico__linha {
    @apply fill-none;
    stroke: var(--color-marca);
    stroke-width: 2;
    stroke-linejoin: round;
}
.grafico__ponto {
    fill: var(--color-marca);
    stroke: var(--color-superficie-1);
    stroke-width: 2;
}
.grafico__alvo {
    @apply fill-transparent;
}
.grafico__mira {
    stroke: var(--color-borda-forte);
}
.grafico__valor {
    @apply font-mono text-[13px] font-bold;
    fill: var(--color-texto);
}
.grafico__tabela {
    @apply mt-2 text-legenda text-texto-3;
}
.grafico__tabela td {
    @apply pr-6 font-mono tabular-nums;
}
/* #endregion */
</style>
