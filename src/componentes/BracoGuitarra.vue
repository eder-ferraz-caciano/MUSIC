<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePedidoSom } from '../compartilhado/pedido-som'
import { audio } from '../compartilhado/audio'
import { STRING_NUMBERS, type FretPosition, type PitchClass, type StringNumber } from '../compartilhado/teoria'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import type { NotaBraco, SelecaoCasa } from './BracoGuitarra.tipos'
import BracoCorda from './BracoCorda.vue'

// #region Propriedades e eventos

const props = withDefaults(
    defineProps<{
        strings?: readonly StringNumber[]
        frets?: number
        activeNotes?: readonly NotaBraco[]
        playingNote?: FretPosition | null
        /** Primeira e última casa em foco: faixa clara no braço, trazida para a vista. */
        regiao?: readonly [number, number]
        /** Nome de cada nota no tom mostrado (casas vazias também). */
        nomeDaCasa?: (pc: PitchClass) => string
        showAllNotes?: boolean
        /** Clique toca a nota (lições). */
        interactiveNotes?: boolean
        /** Modo seleção: toda casa (inclusive a 0) é botão e emite `selecionar`, sem som. */
        selecionavel?: boolean
        /** Bloqueia a seleção (ex.: pergunta já respondida). */
        desabilitado?: boolean
    }>(),
    {
        strings: () => STRING_NUMBERS,
        frets: 22,
        activeNotes: () => [],
        playingNote: null,
        regiao: undefined,
        nomeDaCasa: undefined,
    },
)
const emit = defineEmits<{ selecionar: [casa: SelecaoCasa] }>()
const preferencias = usePreferencias()

// #endregion

// #region Geometria do braço

/** Casas com marcação simples e dupla (padrão de guitarra). */
const MARCA_SIMPLES = [3, 5, 7, 9, 15, 17, 19, 21]
const MARCA_DUPLA = [12, 24]

const casas = computed(() => Array.from({ length: props.frets }, (_, i) => i + 1))

/** Largura mínima: 56px por casa (5 casas cabem a 320 px), nunca menos que 800px (braços curtos: 560px).
 *  No modo seleção (quiz) fica compacto, 36px por casa, para caber mais casas no celular. */
const larguraMinima = computed(() =>
    props.selecionavel ? `${props.frets * 36}px` : `${Math.max(props.frets <= 12 ? 560 : 800, props.frets * 56)}px`,
)

// #endregion

// #region Região em foco: faixa sobre as casas e rolagem até ela

const raiz = ref<HTMLElement | null>(null)
/** Quanto a bolinha da corda solta passa da pestana, e meia bolinha dentro da casa. */
const SOLTA_PX = 32
const MEIA_NOTA_PX = 12
const estiloRegiao = computed(() => {
    if (!props.regiao) return undefined
    const de = Math.max(1, props.regiao[0])
    const ate = Math.max(de, props.regiao[1])
    return { left: `${((de - 1) / props.frets) * 100}%`, width: `${((ate - de + 1) / props.frets) * 100}%` }
})
watch(
    () => [props.regiao?.[0], props.regiao?.[1], props.frets, raiz.value] as const,
    () => {
        const el = raiz.value
        if (!el || !props.regiao) return
        // Centro da faixa clara, medido na madeira (as bordas do braço não contam como casa)
        const madeira = el.firstElementChild as HTMLElement
        const meio = (Math.max(1, props.regiao[0]) - 1 + props.regiao[1]) / 2 / props.frets
        // Com corda solta, o que precisa caber vai da bolinha dela até a última nota
        const fimDasNotas = ((props.regiao[1] - 0.5) / props.frets) * madeira.clientWidth + MEIA_NOTA_PX
        const noBraco = props.regiao[0] === 0 ? (fimDasNotas - SOLTA_PX) / 2 : meio * madeira.clientWidth
        const centro = madeira.offsetLeft + madeira.clientLeft + noBraco
        const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el.scrollTo({ left: centro - el.clientWidth / 2, behavior: suave ? 'smooth' : 'auto' })
    },
    { flush: 'post' },
)

// #endregion

// #region Interação: tocar (lições) ou selecionar (treino)

const som = usePedidoSom()
const aoClicarCasa = async (s: StringNumber, f: number) => {
    if (props.selecionavel) {
        if (!props.desabilitado) emit('selecionar', { string: s, fret: f })
        return
    }
    if (!props.interactiveNotes) return
    if (!(await som.ligar())) return
    audio.tocarNota(audio.notaDaCasa(s, f))
}

/** Uma parada de Tab no braço inteiro: a última casa focada ou, antes disso, a primeira nota mostrada. */
const focada = ref<FretPosition | null>(null)
const temBotao = ({ string: s, fret: f }: FretPosition) =>
    props.strings.includes(s) &&
    f <= props.frets &&
    (f > 0 ||
        !!props.selecionavel ||
        !!props.showAllNotes ||
        props.activeNotes.some((n) => n.string === s && n.fret === 0))
const casaDoTab = computed<FretPosition>(
    () =>
        [focada.value, ...props.activeNotes].find((p) => !!p && temBotao(p)) ?? { string: props.strings[0]!, fret: 1 },
)
const aoFocar = (e: FocusEvent) => {
    const { corda, casa } = (e.target as HTMLElement).dataset
    if (corda && casa) focada.value = { string: Number(corda) as StringNumber, fret: Number(casa) }
}
const nomeDoBraco = computed(
    () =>
        `Braço ${preferencias.instrumento === 'guitarra' ? 'da guitarra' : 'do violão'}` +
        (props.selecionavel || props.interactiveNotes ? ': use as setas para andar pelas casas' : ''),
)

/** Setas movem o foco entre casas (invertendo o eixo no modo canhoto). */
const aoTeclar = (e: KeyboardEvent) => {
    const alvo = e.target as HTMLElement
    const s = Number(alvo.dataset.corda)
    const f = Number(alvo.dataset.casa)
    if (!(props.selecionavel || props.interactiveNotes) || Number.isNaN(s) || Number.isNaN(f)) return
    const lado = preferencias.canhoto ? -1 : 1
    const passos: Record<string, [number, number]> = {
        ArrowRight: [0, lado],
        ArrowLeft: [0, -lado],
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
    }
    const passo = passos[e.key]
    if (!passo) return
    const i = props.strings.indexOf(s as StringNumber) + passo[0]
    const corda = props.strings[Math.min(Math.max(i, 0), props.strings.length - 1)]
    const casa = Math.min(Math.max(f + passo[1], 0), props.frets)
    const braco = e.currentTarget as HTMLElement
    braco.querySelector<HTMLElement>(`[data-corda="${corda}"][data-casa="${casa}"]`)?.focus()
    e.preventDefault()
}

// #endregion
</script>

<template>
    <div
        ref="raiz"
        class="braco"
        :class="{ 'braco--canhoto': preferencias.canhoto }"
        role="group"
        :aria-label="nomeDoBraco"
        :tabindex="selecionavel || interactiveNotes ? -1 : undefined"
        @focusin="aoFocar"
        @keydown="aoTeclar"
    >
        <div class="braco__madeira" :style="{ minWidth: larguraMinima }">
            <!-- #region Trastes, marcações e numeração -->
            <div class="braco__trastes" aria-hidden="true">
                <div v-if="regiao" class="braco__regiao" :style="estiloRegiao"></div>
                <div v-for="f in casas" :key="f" class="braco__casa">
                    <div v-if="MARCA_SIMPLES.includes(f)" class="braco__marca braco__marca--centro"></div>
                    <template v-if="MARCA_DUPLA.includes(f)">
                        <div class="braco__marca braco__marca--alto"></div>
                        <div class="braco__marca braco__marca--baixo"></div>
                    </template>
                    <div class="braco__numero">{{ f }}</div>
                </div>
            </div>
            <!-- #endregion -->

            <!-- #region Cordas e notas -->
            <BracoCorda
                v-for="s in strings"
                :key="s"
                :corda="s"
                :casas="casas"
                :active-notes="activeNotes"
                :playing-note="playingNote"
                :nome-da-casa="nomeDaCasa"
                :show-all-notes="showAllNotes"
                :interactive-notes="interactiveNotes"
                :selecionavel="selecionavel"
                :desabilitado="desabilitado"
                :casa-do-tab="casaDoTab.string === s ? casaDoTab.fret : undefined"
                @casa="aoClicarCasa(s, $event)"
            />
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Moldura e madeira do braço */
/* Área rolável que contém o braço */
.braco {
    @apply scrollbar-fina relative isolate w-full overflow-x-auto overflow-y-hidden rounded-cartao px-10 pt-8 pb-10;
}

/* Madeira com pestana clara à esquerda */
.braco__madeira {
    @apply relative my-2 flex h-56 flex-col justify-between rounded-r-lg border-l-[10px] border-stone-200 py-2 shadow-[inset_0_6px_14px_rgba(0,0,0,0.6),0_12px_32px_-12px_rgba(0,0,0,0.8)];
    /* Escala de jacarandá: madeira escura com veio sutil */
    background: linear-gradient(180deg, #2b1d15 0%, #3a271b 50%, #2b1d15 100%);
}
/* #endregion */

/* #region Canhoto: espelha o braço inteiro e "desespelha" os textos */
.braco--canhoto {
    transform: scaleX(-1);
}
.braco--canhoto .braco__numero,
.braco--canhoto :deep(.nota),
.braco--canhoto :deep(.nota-fantasma),
.braco--canhoto :deep(.corda-solta) {
    transform: scaleX(-1);
}
/* #endregion */

/* #region Trastes e marcações */
.braco__trastes {
    @apply absolute inset-0 flex;
}

.braco__casa {
    @apply relative flex-1 border-r-[3px] border-stone-400/80 shadow-[1px_0_0_rgba(255,255,255,0.25)];
}

/* Casas do desenho atual */
.braco__regiao {
    @apply absolute -inset-y-1 rounded-md bg-destaque/12 ring-1 ring-destaque/50 transition-all duration-300 motion-reduce:transition-none;
}

/* Bolinha de marcação (3, 5, 7… e dupla na 12) */
.braco__marca {
    @apply absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stone-100/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)];
}
.braco__marca--centro {
    @apply top-1/2;
}
.braco__marca--alto {
    @apply top-[25%];
}
.braco__marca--baixo {
    @apply bottom-[25%];
}

/* Número da casa abaixo do braço */
.braco__numero {
    @apply absolute -bottom-6 left-1/2 -translate-x-1/2 text-legenda font-semibold text-texto-3 tabular-nums;
}
/* #endregion */
</style>
