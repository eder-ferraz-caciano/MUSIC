<script setup lang="ts">
// #region Uma corda do BracoGuitarra: casas, notas e corda solta
import {
    noteNameAt,
    pitchClassAt,
    type FretPosition,
    type PitchClass,
    type StringNumber,
} from '../compartilhado/teoria'
import { estiloMatiz } from '../compartilhado/tema/matizes'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import type { NotaBraco } from './BracoGuitarra.tipos'

const props = defineProps<{
    corda: StringNumber
    casas: readonly number[]
    activeNotes: readonly NotaBraco[]
    playingNote: FretPosition | null
    /** Nome de cada nota no tom mostrado; sem isso, com sustenido. */
    nomeDaCasa?: (pc: PitchClass) => string
    showAllNotes?: boolean
    interactiveNotes?: boolean
    selecionavel?: boolean
    desabilitado?: boolean
    /** Casa desta corda que recebe o Tab (as outras, pelas setas); undefined se é de outra corda. */
    casaDoTab?: number
}>()
const emit = defineEmits<{ casa: [fret: number] }>()
const preferencias = usePreferencias()

/** Cordas graves mais grossas e opacas. */
const estiloLinha = { opacity: 0.7 + props.corda * 0.05, height: `${1 + props.corda * 0.2}px` }

/** Nota de uma casa, na grafia do tom quando ele é conhecido. */
const nomeEm = (f: number) => props.nomeDaCasa?.(pitchClassAt(props.corda, f)) ?? noteNameAt(props.corda, f)

const notaEm = (f: number) => props.activeNotes.find((n) => n.string === props.corda && n.fret === f)
const tocando = (f: number) => props.playingNote?.string === props.corda && props.playingNote?.fret === f

/** Rótulo exibido (na notação preferida): o da nota ativa ou o calculado. */
const rotulo = (f: number) => {
    const bruto = notaEm(f)?.label ?? (props.showAllNotes ? nomeEm(f) : '')
    return bruto ? preferencias.rotulo(bruto) : ''
}

/** Estilo (matiz) da nota ativa; sem nota ativa usa o acento roxo padrão. */
const estiloNota = (f: number) => estiloMatiz(notaEm(f)?.matiz ?? 'purple')
const classesNota = (f: number) => [
    `nota--${notaEm(f)?.enfase ?? 'normal'}`,
    { 'nota--tocando': tocando(f), 'nota--apagada': notaEm(f)?.apagada },
]

/** Casa vira botão no modo de tocar ou de seleção. */
const clicavel = (f: number) =>
    props.selecionavel || (props.interactiveNotes && (f > 0 || !!notaEm(0) || !!props.showAllNotes))

/** Descrição acessível: curta no modo seleção (não entrega a resposta do quiz). */
const descricao = (f: number) =>
    props.selecionavel
        ? `Corda ${props.corda}, casa ${f}`
        : `${preferencias.rotulo(notaEm(f)?.descricao ?? nomeEm(f))} — corda ${props.corda}, ${f === 0 ? 'corda solta' : `casa ${f}`}`

/** Sem nota ativa, a casa 0 mostra o nome da corda solta (referência para iniciantes). */
const rotuloSolta = () => rotulo(0) || preferencias.rotulo(noteNameAt(props.corda, 0))

/** Identidade da casa 0: tipo de elemento + nota exibida + matiz. */
const chaveSolta = () => `${clicavel(0) ? 'b' : 'd'}-${notaEm(0)?.label ?? ''}-${notaEm(0)?.matiz ?? ''}`

const classeSolta = () => [
    notaEm(0) ? ['nota', ...classesNota(0)] : props.showAllNotes ? 'corda-solta--rotulo' : 'corda-solta--nome',
    { 'corda-solta--interativa': clicavel(0), 'corda-solta--alvo': props.selecionavel && !notaEm(0) },
]
// #endregion
</script>

<template>
    <div class="corda">
        <div class="corda__linha" :style="estiloLinha"></div>

        <!-- #region Casas 1..n -->
        <div class="corda__casas">
            <component
                :is="clicavel(f) ? 'button' : 'div'"
                v-for="f in casas"
                :key="f"
                :type="clicavel(f) ? 'button' : undefined"
                :tabindex="clicavel(f) ? (casaDoTab === f ? 0 : -1) : undefined"
                class="corda__casa"
                :class="{ 'corda__casa--interativa': clicavel(f) }"
                :data-corda="corda"
                :data-casa="f"
                :aria-disabled="selecionavel && desabilitado ? true : undefined"
                :aria-label="clicavel(f) ? descricao(f) : undefined"
                @click="emit('casa', f)"
            >
                <span v-if="showAllNotes && !notaEm(f)" class="nota-fantasma">{{ rotulo(f) }}</span>
                <span
                    v-if="notaEm(f)"
                    class="nota"
                    :class="classesNota(f)"
                    :style="estiloNota(f)"
                    :role="clicavel(f) ? undefined : 'img'"
                    :aria-label="clicavel(f) ? undefined : descricao(f)"
                >
                    <span v-if="!notaEm(f)?.apagada" class="nota__casa">{{ f }}ª</span>
                    {{ rotulo(f) }}
                </span>
            </component>
        </div>
        <!-- #endregion -->

        <!-- #region Corda solta (casa 0): fora da faixa de trastes -->
        <!-- :key muda com a nota/tipo: recria o elemento em vez de remendar cor e rótulo antigos -->
        <component
            :is="clicavel(0) ? 'button' : 'div'"
            :key="chaveSolta()"
            :type="clicavel(0) ? 'button' : undefined"
            :role="clicavel(0) ? undefined : 'img'"
            :tabindex="clicavel(0) ? (casaDoTab === 0 ? 0 : -1) : undefined"
            class="corda-solta"
            :class="classeSolta()"
            :style="estiloNota(0)"
            :data-corda="corda"
            :data-casa="0"
            :aria-disabled="selecionavel && desabilitado ? true : undefined"
            :aria-label="descricao(0)"
            @click.stop="emit('casa', 0)"
        >
            {{ rotuloSolta() }}
        </component>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Linha da corda e células das casas */
.corda {
    @apply relative z-10 flex h-[34px] w-full items-center;
}
.corda__linha {
    @apply absolute h-[2px] w-full bg-gradient-to-r from-stone-200 via-stone-300 to-stone-400 shadow-[0_2px_4px_rgba(0,0,0,0.8)];
}
.corda__casas {
    @apply absolute inset-0 flex;
}
/* Célula de uma casa; vira botão quando clicável */
.corda__casa {
    @apply relative flex flex-1 items-center justify-center rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-destaque;
}
.corda__casa--interativa {
    @apply cursor-pointer hover:bg-white/10 aria-disabled:cursor-default aria-disabled:hover:bg-transparent;
}
/* #endregion */

/* #region Notas */
/* Nome da nota em segundo plano (modo "todas as notas") */
.nota-fantasma {
    @apply pointer-events-none absolute z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black/30 text-[10px] font-bold text-white/50;
}
/* Marcador de nota ativa; a cor vem do matiz (--matiz-*) */
.nota {
    @apply pointer-events-none absolute z-20 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg ring-2 ring-white/50 transition-all duration-300;
    /* Tom fundo do matiz: letra branca com contraste acima de 4,5:1 */
    background-color: color-mix(in oklab, var(--matiz-600) 88%, black);
}
/* Raiz: sombra no próprio matiz */
.nota--raiz {
    box-shadow: 0 10px 15px -3px color-mix(in oklab, var(--matiz-500) 40%, transparent);
}
/* Nota especial (sétima, blue note…): tom claro, texto escuro, anel do matiz */
.nota--especial {
    @apply font-bold text-black;
    background-color: var(--matiz-400);
    --tw-ring-color: var(--matiz-300);
}
/* Nota tocando agora: amplia e brilha */
.nota--tocando {
    @apply z-40 scale-150 shadow-destaque ring-4 ring-destaque;
}
/* Desenho vizinho: ao fundo, só o contorno */
.nota--apagada {
    @apply h-6 w-6 bg-superficie-3/90 text-[10px] text-texto-2 shadow-none ring-1 ring-white/25;
}
/* Número da casa sobre a nota */
.nota__casa {
    @apply pointer-events-none absolute -top-2.5 rounded-sm bg-fundo/90 px-1 text-[0.625rem] leading-none font-bold text-destaque ring-1 ring-destaque/40;
}
/* #endregion */

/* #region Corda solta (casa 0) */
.corda-solta {
    @apply absolute -left-8 z-20 flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-destaque;
}
.corda-solta--rotulo {
    @apply bg-superficie-3 text-texto-2;
}
.corda-solta--nome {
    @apply text-texto-3;
}
/* Área de toque maior que a bolinha */
.corda-solta--interativa::before {
    @apply absolute -inset-x-1.5 -inset-y-[3px];
    content: '';
}
/* Alvo vazio da corda solta no modo seleção */
.corda-solta--alvo {
    @apply border border-dashed border-texto-3 opacity-100;
}
.corda-solta--interativa {
    @apply pointer-events-auto cursor-pointer hover:brightness-125 aria-disabled:cursor-default;
}
.corda-solta:not(.corda-solta--interativa) {
    @apply pointer-events-none;
}
/* #endregion */
</style>
