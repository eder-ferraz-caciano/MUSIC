<script setup lang="ts">
import { comportamentoDaRolagem } from '../compartilhado/rolagem'
import { computed, nextTick, ref, watch } from 'vue'
import { audio } from '../compartilhado/audio'
import { proximoIndice } from '../compartilhado/navegacao-setas'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import { ehTeclaPreta, midiToNote, noteName, teclasEntre } from '../compartilhado/teoria'
import { ROTULO_MARCA, type MarcasTeclado } from './TecladoPiano.tipos'

// #region Teclado tocável de `de` a `ate` (MIDI; as duas pontas em teclas brancas)
const props = withDefaults(
    defineProps<{
        de?: number
        ate?: number
        marcas?: MarcasTeclado
        /** Nomes nas teclas: todas, ou só as marcadas (jogo). */
        nomes?: 'todas' | 'marcadas'
        rotulo?: string
        /** Nome da nota na grafia do tom (Si♭ em vez de Lá♯). */
        nomear?: (midi: number) => string
    }>(),
    {
        de: 60,
        ate: 84,
        marcas: () => ({}),
        nomes: 'todas',
        rotulo: 'Teclado',
        nomear: (midi: number) => noteName(midi),
    },
)
const emit = defineEmits<{ tocar: [midi: number] }>()

const preferencias = usePreferencias()
const teclas = computed(() => teclasEntre(props.de, props.ate))
const brancas = computed(() => teclas.value.filter((t) => !t.preta).length)
// Branca sem marca fica com o nome simples: Si, e não Dó♭, mesmo em tom com bemóis
const nome = (midi: number) =>
    preferencias.rotulo(props.marcas[midi] || ehTeclaPreta(midi) ? props.nomear(midi) : noteName(midi))
const mostraNome = (midi: number, preta: boolean) => !!props.marcas[midi] || (props.nomes === 'todas' && !preta)
const descricao = (midi: number, preta: boolean) => {
    const m = props.marcas[midi]
    // No jogo a leitura também não entrega a resposta: diz só a cor, que é a pista de quem enxerga
    if (!mostraNome(midi, preta) && props.nomes === 'marcadas')
        return `Tecla ${preta ? 'preta' : 'branca'}, ${midi - props.de + 1}ª`
    const partes = [`${nome(midi)}, oitava ${Math.floor(midi / 12) - 1}`]
    if (m && m.tom !== 'soando') partes.push(ROTULO_MARCA[m.tom])
    if (m?.dedo) partes.push(`dedo ${m.dedo}`)
    return partes.join(', ')
}
// #endregion

// #region Tocar: no toque do dedo quando o som já está pronto; o primeiro espera o clique (exigência do iPhone)
const jaTocou = ref<number | null>(null)
const soar = (midi: number) => {
    audio.tocarNota(midiToNote(midi))
    emit('tocar', midi)
}
const aoEncostar = (midi: number, e: PointerEvent) => {
    if (e.button !== 0 || audio.estadoSom.value !== 'pronto') return
    jaTocou.value = midi
    soar(midi)
}
const aoClicar = (midi: number, e: MouseEvent) => {
    // detail 0 = teclado do computador ou leitor de tela: nunca houve toque antes
    if (e.detail === 0 || jaTocou.value !== midi) soar(midi)
    jaTocou.value = null
}
// #endregion

// #region Setas andam pelas teclas (um só Tab para o teclado inteiro)
const caixa = ref<HTMLElement | null>(null)
const focada = ref(props.de)
watch(
    () => [props.de, props.ate],
    () => (focada.value = props.de),
)
const aoTeclar = (e: KeyboardEvent) => {
    const destino = proximoIndice(focada.value - props.de, e.key, teclas.value.length)
    if (destino === null) return
    e.preventDefault()
    focada.value = props.de + destino
    caixa.value?.querySelector<HTMLElement>(`[data-midi="${focada.value}"]`)?.focus()
}
// #endregion

// #region No celular, rola de lado até a tecla marcada
watch(
    () => props.marcas,
    async (marcas) => {
        await nextTick()
        const el = caixa.value
        const midis = Object.keys(marcas).map(Number)
        if (!el || !midis.length || el.scrollWidth <= el.clientWidth) return
        const alvos = midis.map((m) => el.querySelector<HTMLElement>(`[data-midi="${m}"]`)).filter((t) => t !== null)
        const caixaTela = el.getBoundingClientRect()
        const lados = alvos.map((t) => t.getBoundingClientRect())
        const esq = Math.min(...lados.map((r) => r.left)) - caixaTela.left
        const dir = Math.max(...lados.map((r) => r.right)) - caixaTela.left
        if (esq >= 0 && dir <= el.clientWidth) return
        el.scrollTo({ left: el.scrollLeft + (esq + dir - el.clientWidth) / 2, behavior: comportamentoDaRolagem() })
    },
    { immediate: true },
)
// #endregion
</script>

<template>
    <div ref="caixa" class="piano" role="group" :aria-label="rotulo" @keydown="aoTeclar">
        <div class="piano__teclas" :style="{ '--brancas': brancas }">
            <button
                v-for="t in teclas"
                :key="t.midi"
                type="button"
                class="piano__tecla"
                :class="[
                    t.preta ? 'piano__tecla--preta' : 'piano__tecla--branca',
                    marcas[t.midi] && `piano__tecla--${marcas[t.midi]!.tom}`,
                ]"
                :style="{ '--posicao': t.posicao }"
                :data-midi="t.midi"
                :aria-label="descricao(t.midi, t.preta)"
                :tabindex="t.midi === focada ? 0 : -1"
                @pointerdown="aoEncostar(t.midi, $event)"
                @click="aoClicar(t.midi, $event)"
                @focus="focada = t.midi"
            >
                <span v-if="marcas[t.midi]?.dedo" class="piano__dedo">{{ marcas[t.midi]!.dedo }}</span>
                <span v-if="mostraNome(t.midi, t.preta)" class="piano__nome">
                    {{ marcas[t.midi]?.texto ?? nome(t.midi) }}
                </span>
            </button>
        </div>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Caixa: rola de lado quando as teclas não cabem */
.piano {
    @apply scrollbar-fina w-full overflow-x-auto rounded-controle pb-2;
    touch-action: pan-x pan-y;
}
.piano__teclas {
    @apply relative h-44 select-none sm:h-52;
    min-width: calc(var(--brancas) * 2.5rem);
    max-width: calc(var(--brancas) * 4rem);
}
/* #endregion */

/* #region Teclas brancas (marfim) e pretas (madeira escura) */
.piano__tecla {
    @apply absolute top-0 flex cursor-pointer flex-col items-center justify-end gap-1 rounded-b-controle pb-2 text-legenda font-semibold;
}
.piano__tecla--branca {
    @apply h-full border border-tinta/40 bg-papel text-tinta/75;
    left: calc(var(--posicao) / var(--brancas) * 100%);
    width: calc(100% / var(--brancas));
}
.piano__tecla--preta {
    @apply z-10 h-[60%] border border-fundo bg-tinta text-[0.6875rem] text-texto shadow-elevada;
    left: calc((var(--posicao) - 0.32) / var(--brancas) * 100%);
    width: calc(64% / var(--brancas));
}
.piano__tecla:active {
    @apply brightness-90;
}
.piano__tecla:focus-visible {
    @apply z-20 -outline-offset-4 outline-marca-escura;
}
.piano__nome {
    @apply leading-none whitespace-nowrap;
}
.piano__dedo {
    @apply flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tinta font-mono text-sm text-texto;
}
/* #endregion */

/* #region Marcas: cor e, para não depender só dela, dedo ou nome na tecla */
.piano__tecla--nota {
    @apply bg-ocre-300 text-tinta;
}
.piano__tecla--soando {
    @apply bg-destaque text-tinta;
}
.piano__tecla--alvo {
    @apply bg-marca text-tinta;
}
.piano__tecla--outra-mao {
    @apply bg-rio-300 text-tinta;
}
.piano__tecla--erro {
    @apply bg-erro text-tinta;
}
/* #endregion */
</style>
