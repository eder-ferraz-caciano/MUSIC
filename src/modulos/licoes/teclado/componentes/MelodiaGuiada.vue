<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue'
import { Mic, MicOff, Play, RotateCcw, Square } from 'lucide-vue-next'
import { erroDoMicrofone } from '../../../../compartilhado/microfone'
import type { NotaMelodia } from '../../../../compartilhado/melodias/melodias.tipos'
import { ehTeclaPreta, noteName } from '../../../../compartilhado/teoria'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import Botao from '../../../../componentes/Botao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import { useMelodiaGuiada } from '../useMelodiaGuiada'

// #region Notas em fila, tecla da vez acesa e três jeitos de seguir: tela, ouvir ou microfone
const props = withDefaults(
    defineProps<{ notas: readonly NotaMelodia[]; bpm?: number; nomear?: (midi: number) => string }>(),
    { bpm: 80, nomear: (midi: number) => noteName(midi) },
)
const preferencias = usePreferencias()
const bpm = ref(props.bpm)
watch(
    () => props.bpm,
    (b) => (bpm.value = b),
)
const { erros, total, terminou, indice, marcas, tocando, mic, tocarTecla, ouvir, recomecar } = useMelodiaGuiada(
    toRef(props, 'notas'),
    bpm,
)
const alturas = computed(() => props.notas.flatMap((n) => (n.midi === null ? [] : [n.midi])))
// Pontas em teclas brancas, com uma de folga
const branca = (midi: number, passo: 1 | -1): number => (ehTeclaPreta(midi) ? branca(midi + passo, passo) : midi)
const de = computed(() => branca(Math.min(...alturas.value) - 1, -1))
const ate = computed(() => branca(Math.max(...alturas.value) + 1, 1))
const erroMic = computed(() => erroDoMicrofone(mic.estado.value))
const alternarMic = () => (mic.estado.value === 'ouvindo' ? mic.parar() : void mic.iniciar())
const situacao = computed(() => {
    if (tocando.value) return 'Ouça e acompanhe as teclas acesas.'
    if (terminou.value)
        return erros.value ? `Chegou ao fim! Teclas trocadas: ${erros.value}.` : 'Chegou ao fim sem errar!'
    return `Nota ${indice.value + 1} de ${total.value}: a tecla laranja espera você.`
})
// #endregion

// #region A fila de notas acompanha a da vez, sem mexer na página
const fila = ref<HTMLElement | null>(null)
watch(indice, (i) => {
    const caixa = fila.value
    const item = caixa?.children[i] as HTMLElement | undefined
    if (caixa && item)
        caixa.scrollTo({ left: item.offsetLeft - caixa.clientWidth / 2 + item.offsetWidth / 2, behavior: 'smooth' })
})
// #endregion
</script>

<template>
    <div class="guiada">
        <ol ref="fila" class="guiada__fila" aria-label="Notas da melodia" tabindex="0">
            <li
                v-for="(n, i) in notas"
                :key="i"
                class="guiada__nota"
                :class="{ 'guiada__nota--vez': i === indice, 'guiada__nota--feita': i < indice }"
                :style="{ '--tempos': n.tempos }"
                :aria-current="i === indice ? 'step' : undefined"
            >
                {{ n.midi === null ? 'pausa' : preferencias.rotulo(nomear(n.midi)) }}
            </li>
        </ol>
        <p class="guiada__situacao" role="status">{{ situacao }}</p>
        <TecladoPiano :de="de" :ate="ate" :marcas="marcas" :nomear="nomear" @tocar="tocarTecla" />
        <div class="guiada__acoes">
            <Botao variante="primario" @click="ouvir">
                <component :is="tocando ? Square : Play" aria-hidden="true" />{{ tocando ? 'Parar' : 'Ouvir' }}
            </Botao>
            <Botao @click="recomecar"><RotateCcw aria-hidden="true" />Do começo</Botao>
            <Botao :ativo="mic.estado.value === 'ouvindo'" @click="alternarMic">
                <component :is="mic.estado.value === 'ouvindo' ? MicOff : Mic" aria-hidden="true" />
                {{ mic.estado.value === 'ouvindo' ? 'Desligar microfone' : 'Tocar no meu teclado' }}
            </Botao>
        </div>
        <ControleBpm v-model="bpm" />
        <p v-if="mic.estado.value === 'ouvindo'" class="guiada__dica">
            Toque uma nota por vez no seu teclado, perto do aparelho. O app avança quando ouvir a nota certa.
        </p>
        <p v-if="erroMic" class="guiada__dica" role="alert">{{ erroMic.titulo }}: {{ erroMic.texto }}</p>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Fila de notas: largura acompanha a duração */
.guiada {
    @apply flex min-w-0 flex-col gap-4;
}
.guiada__fila {
    @apply scrollbar-fina relative flex gap-1 overflow-x-auto pb-2;
}
.guiada__nota {
    @apply flex h-10 shrink-0 items-center justify-center rounded-controle border border-borda px-1 text-legenda font-semibold text-texto-2;
    min-width: calc(1.25rem + var(--tempos) * 1.5rem);
}
.guiada__nota--feita {
    @apply bg-superficie-2 text-texto-3;
}
.guiada__nota--vez {
    @apply border-marca bg-marca text-tinta;
}
/* #endregion */

/* #region Situação, botões e dicas */
.guiada__situacao {
    @apply text-corpo text-texto;
}
.guiada__acoes {
    @apply flex flex-wrap gap-2;
}
.guiada__dica {
    @apply text-legenda text-texto-2;
}
/* #endregion */
</style>
