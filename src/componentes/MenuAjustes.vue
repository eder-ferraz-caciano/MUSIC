<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, Guitar, LoaderCircle, Piano, Settings } from 'lucide-vue-next'
import IconeGuitarra from './IconeGuitarra.vue'
import { audio, TIMBRES, META_TIMBRE, MENSAGEM_SOM_INDISPONIVEL } from '../compartilhado/audio'
import type { Timbre } from '../compartilhado/audio'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import SonsOffline from './SonsOffline.vue'
import OpcoesPreferencias from './OpcoesPreferencias.vue'
import { proximoIndice } from '../compartilhado/navegacao-setas'

// #region Estado do popover: abre/fecha, Esc e clique fora
const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)
const botao = ref<HTMLButtonElement | null>(null)

// Ícone desenhado por timbre (violão acústico ou guitarra elétrica), no lugar de emoji
const ICONE: Record<Timbre, typeof Guitar | typeof IconeGuitarra> = {
    nylon: Guitar,
    steel: Guitar,
    electric: IconeGuitarra,
    dist: IconeGuitarra,
    piano: Piano,
}

// Setas na lista de timbres: escolhem o vizinho e levam o foco a ele (padrão de grupo de rádio)
const lista = ref<HTMLElement | null>(null)
const aoNavegar = async (e: KeyboardEvent, i: number) => {
    const destino = proximoIndice(i, e.key, TIMBRES.length)
    if (destino === null) return
    e.preventDefault()
    escolher(TIMBRES[destino]!)
    await nextTick()
    lista.value?.querySelectorAll<HTMLElement>('[role="radio"]')[destino]?.focus()
}

// Aplica o timbre escolhido (mantém aberto para ajustar o resto)
const preferencias = usePreferencias()
const escolher = preferencias.escolherTimbre

// Fecha ao clicar fora do componente
const aoClicarFora = (e: PointerEvent) => {
    if (aberto.value && raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
}

// Fecha com Esc devolvendo o foco ao botão
const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && aberto.value) {
        e.preventDefault()
        aberto.value = false
        botao.value?.focus()
    }
}

// Tab para fora: fecha, para não cobrir o controle que recebeu o foco
const aoSairFoco = (e: FocusEvent) => {
    if (e.relatedTarget && !raiz.value?.contains(e.relatedTarget as Node)) aberto.value = false
}

onMounted(() => {
    document.addEventListener('pointerdown', aoClicarFora)
    document.addEventListener('keydown', aoTeclar)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', aoClicarFora)
    document.removeEventListener('keydown', aoTeclar)
})
// #endregion
</script>

<template>
    <!-- #region Botão ⚙ + popover de ajustes (timbre e preferências) -->
    <div ref="raiz" class="menu-ajustes" @focusout="aoSairFoco">
        <button
            ref="botao"
            type="button"
            class="menu-ajustes__botao"
            :class="{ 'menu-ajustes__botao--aberto': aberto }"
            :aria-label="`Ajustes (som: ${META_TIMBRE[audio.timbreAtual.value].label})`"
            aria-haspopup="true"
            :aria-expanded="aberto"
            aria-controls="menu-ajustes-painel"
            @click="aberto = !aberto"
        >
            <LoaderCircle v-if="audio.carregando.value" class="menu-ajustes__spinner" aria-hidden="true" />
            <component :is="ICONE[audio.timbreAtual.value]" v-else class="menu-ajustes__icone" aria-hidden="true" />
            <Settings class="menu-ajustes__engrenagem" aria-hidden="true" />
        </button>

        <div v-if="aberto" id="menu-ajustes-painel" class="menu-ajustes__painel" role="group" aria-label="Ajustes">
            <p class="menu-ajustes__titulo" aria-hidden="true">Som do instrumento</p>
            <!-- Roving tabindex: Tab entra no escolhido; setas, Home e End trocam de timbre -->
            <div ref="lista" class="menu-ajustes__timbres" role="radiogroup" aria-label="Som do instrumento">
                <button
                    v-for="(chave, i) in TIMBRES"
                    :key="chave"
                    type="button"
                    role="radio"
                    class="menu-ajustes__opcao"
                    :class="{ 'menu-ajustes__opcao--ativa': audio.timbreAtual.value === chave }"
                    :aria-checked="audio.timbreAtual.value === chave"
                    :tabindex="audio.timbreAtual.value === chave ? 0 : -1"
                    @click="escolher(chave)"
                    @keydown="aoNavegar($event, i)"
                >
                    <component :is="ICONE[chave]" class="menu-ajustes__icone" aria-hidden="true" />
                    {{ META_TIMBRE[chave].label }}
                    <Check v-if="audio.timbreAtual.value === chave" class="menu-ajustes__marcado" aria-hidden="true" />
                </button>
            </div>
            <p v-if="audio.estadoSom.value === 'indisponivel'" class="menu-ajustes__reserva" role="status">
                {{ MENSAGEM_SOM_INDISPONIVEL }}
            </p>
            <OpcoesPreferencias />
            <SonsOffline />
            <RouterLink to="/boas-vindas" class="menu-ajustes__creditos" @click="aberto = false"
                >Trocar meu nome</RouterLink
            >
            <RouterLink to="/creditos" class="menu-ajustes__creditos" @click="aberto = false"
                >Créditos e licenças</RouterLink
            >
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Âncora do popover */
.menu-ajustes {
    @apply relative;
}
/* #endregion */

/* #region Botão compacto (cabe no cabeçalho do celular) */
.menu-ajustes__botao {
    @apply transicao flex h-10 items-center gap-1.5 rounded-controle border border-borda bg-superficie-1 px-2.5 text-legenda font-semibold text-texto-2 hover:border-borda-forte hover:text-texto;
}
.menu-ajustes__botao--aberto,
.menu-ajustes__botao--aberto:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.menu-ajustes__icone {
    @apply size-4 shrink-0;
}
.menu-ajustes__spinner {
    @apply h-3.5 w-3.5 animate-spin text-marca-clara;
}
.menu-ajustes__engrenagem {
    @apply h-4 w-4;
}
/* #endregion */

/* #region Painel suspenso */
.menu-ajustes__painel {
    @apply absolute top-full right-0 z-50 mt-2 flex max-h-[calc(100dvh-5rem)] w-64 max-w-[calc(100vw-2rem)] flex-col gap-1 overflow-y-auto rounded-cartao border border-borda-forte bg-superficie-2 p-2 shadow-elevada;
}
/* Letra muito ampliada no celular: de ponta a ponta */
@media (width < 19rem) {
    .menu-ajustes__painel {
        @apply fixed inset-x-2 top-14 w-auto max-w-none;
    }
}
.menu-ajustes__reserva {
    @apply px-3 py-2 text-legenda text-texto-2;
}
.menu-ajustes__creditos {
    @apply alvo-toque border-t border-borda px-2.5 text-legenda text-texto-3 hover:text-texto;
}
.menu-ajustes__titulo {
    @apply px-2 pt-1 pb-1.5 text-sobretitulo text-texto-3 uppercase;
}
/* Grupo de rádio dos timbres, com o mesmo respiro do painel */
.menu-ajustes__timbres {
    @apply flex flex-col gap-1;
}
.menu-ajustes__opcao {
    @apply transicao flex min-h-10 items-center gap-2 rounded-controle px-2.5 text-left text-legenda font-semibold text-texto-2 hover:bg-superficie-3 hover:text-texto;
}
.menu-ajustes__opcao--ativa,
.menu-ajustes__opcao--ativa:hover {
    @apply bg-marca/15 text-marca-clara;
}
/* Selecionado: além da cor, um ✓ (o hover/foco só clareia o fundo) */
.menu-ajustes__marcado {
    @apply ml-auto h-4 w-4 shrink-0;
}
/* #endregion */
</style>
