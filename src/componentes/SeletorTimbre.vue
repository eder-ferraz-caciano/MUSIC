<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ChevronDown, LoaderCircle } from 'lucide-vue-next'
import { audio, PRESET_KEYS, PRESET_META } from '../compartilhado/audio'
import type { SoundPreset } from '../compartilhado/audio'

// #region Nomes curtos para caber no cabeçalho
const NOME_CURTO: Record<SoundPreset, string> = {
    nylon: 'Nylon',
    steel: 'Aço',
    electric: 'Limpa',
    dist: 'Distorção',
}
// #endregion

// #region Estado do menu: abre/fecha, Esc e clique fora
const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)
const botao = ref<HTMLButtonElement | null>(null)

// Aplica o timbre escolhido e fecha o menu
const escolher = (timbre: SoundPreset) => {
    audio.setPreset(timbre)
    aberto.value = false
    botao.value?.focus()
}

// Fecha ao clicar fora do componente
const aoClicarFora = (e: PointerEvent) => {
    if (aberto.value && raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
}

// Fecha com Esc devolvendo o foco ao botão
const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && aberto.value) {
        aberto.value = false
        botao.value?.focus()
    }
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
    <!-- #region Botão compacto de timbre + menu -->
    <div ref="raiz" class="seletor-timbre">
        <button
            ref="botao"
            type="button"
            class="seletor-timbre__botao"
            :class="{ 'seletor-timbre__botao--aberto': aberto }"
            :aria-label="`Timbre: ${PRESET_META[audio.currentPreset.value].label}`"
            aria-haspopup="true"
            :aria-expanded="aberto"
            aria-controls="seletor-timbre-opcoes"
            @click="aberto = !aberto"
        >
            <LoaderCircle v-if="audio.loading.value" class="seletor-timbre__spinner" aria-hidden="true" />
            <span v-else class="seletor-timbre__icone" aria-hidden="true">{{
                PRESET_META[audio.currentPreset.value].icon
            }}</span>
            <span class="seletor-timbre__nome">{{ NOME_CURTO[audio.currentPreset.value] }}</span>
            <ChevronDown class="seletor-timbre__seta" aria-hidden="true" />
        </button>

        <div v-if="aberto" id="seletor-timbre-opcoes" class="seletor-timbre__opcoes" role="group" aria-label="Timbres">
            <p class="seletor-timbre__titulo">Som do instrumento</p>
            <button
                v-for="chave in PRESET_KEYS"
                :key="chave"
                type="button"
                class="seletor-timbre__opcao"
                :class="{ 'seletor-timbre__opcao--ativa': audio.currentPreset.value === chave }"
                :aria-pressed="audio.currentPreset.value === chave"
                @click="escolher(chave)"
            >
                <span class="seletor-timbre__icone" aria-hidden="true">{{ PRESET_META[chave].icon }}</span>
                {{ PRESET_META[chave].label }}
            </button>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Âncora do menu */
.seletor-timbre {
    @apply relative;
}
/* #endregion */

/* #region Botão compacto (cabe no cabeçalho do celular) */
.seletor-timbre__botao {
    @apply transicao flex h-9 items-center gap-1.5 rounded-controle border border-borda bg-superficie-1 px-2.5 text-legenda font-semibold text-texto-2 hover:border-borda-forte hover:text-texto;
}
.seletor-timbre__botao--aberto,
.seletor-timbre__botao--aberto:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.seletor-timbre__icone {
    @apply text-sm;
}
.seletor-timbre__nome {
    @apply leading-none;
}
.seletor-timbre__spinner {
    @apply h-3.5 w-3.5 animate-spin text-marca-clara;
}
.seletor-timbre__seta {
    @apply h-3.5 w-3.5;
}
/* #endregion */

/* #region Menu suspenso de timbres */
.seletor-timbre__opcoes {
    @apply absolute top-full right-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded-cartao border border-borda-forte bg-superficie-2 p-2 shadow-elevada;
}
.seletor-timbre__titulo {
    @apply px-2 pt-1 pb-1.5 text-sobretitulo text-texto-3 uppercase;
}
.seletor-timbre__opcao {
    @apply transicao flex h-9 items-center gap-2 rounded-controle px-2.5 text-left text-legenda font-semibold text-texto-2 hover:bg-superficie-3 hover:text-texto;
}
.seletor-timbre__opcao--ativa,
.seletor-timbre__opcao--ativa:hover {
    @apply bg-marca/15 text-marca-clara;
}
/* #endregion */
</style>
