<script setup lang="ts">
import { ref } from 'vue'
import { audio, PRESET_KEYS, PRESET_META } from '../compartilhado/audio'
import type { SoundPreset } from '../compartilhado/audio'

// #region Estado do menu
const aberto = ref(false)

// Aplica o timbre escolhido e fecha o menu
const escolher = (timbre: SoundPreset) => {
    audio.setPreset(timbre)
    aberto.value = false
}
// #endregion
</script>

<template>
    <!-- #region Seletor flutuante de timbre -->
    <div class="seletor-timbre">
        <transition name="seletor-timbre__opcoes">
            <div
                v-if="aberto"
                id="seletor-timbre-opcoes"
                class="seletor-timbre__opcoes"
                role="group"
                aria-label="Timbres"
            >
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
        </transition>

        <!-- Botão que abre/fecha mostrando o timbre atual -->
        <button
            type="button"
            class="seletor-timbre__botao"
            :class="{ 'seletor-timbre__botao--aberto': aberto }"
            title="Mudar som da guitarra"
            :aria-expanded="aberto"
            aria-controls="seletor-timbre-opcoes"
            @click="aberto = !aberto"
        >
            <!-- Spinner enquanto as amostras baixam -->
            <svg
                v-if="audio.loading.value"
                class="seletor-timbre__spinner"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <circle
                    class="seletor-timbre__spinner-trilha"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                />
                <path class="seletor-timbre__spinner-arco" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <span v-else class="seletor-timbre__icone" aria-hidden="true">{{
                PRESET_META[audio.currentPreset.value].icon
            }}</span>
            <span>{{ audio.loading.value ? 'Carregando…' : PRESET_META[audio.currentPreset.value].label }}</span>
            <svg
                class="seletor-timbre__seta"
                :class="{ 'seletor-timbre__seta--aberta': aberto }"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7" />
            </svg>
        </button>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Container fixo no canto */
.seletor-timbre {
    @apply fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-2 md:right-6 md:bottom-6;
}
.seletor-timbre__opcoes {
    @apply mb-1 flex flex-col gap-1.5;
}
/* #endregion */

/* #region Animação de abrir/fechar as opções */
.seletor-timbre__opcoes-enter-active {
    @apply transition-all duration-200 ease-out;
}
.seletor-timbre__opcoes-leave-active {
    @apply transition-all duration-150 ease-in;
}
.seletor-timbre__opcoes-enter-from,
.seletor-timbre__opcoes-leave-to {
    @apply translate-y-2 scale-95 opacity-0;
}
.seletor-timbre__opcoes-enter-to,
.seletor-timbre__opcoes-leave-from {
    @apply translate-y-0 scale-100 opacity-100;
}
/* #endregion */

/* #region Opções de timbre */
.seletor-timbre__opcao {
    @apply transicao flex h-9 items-center gap-2 rounded-controle border border-borda bg-superficie-2 pr-4 pl-3 text-legenda font-semibold whitespace-nowrap text-texto-2 shadow-elevada hover:bg-superficie-3 hover:text-texto;
}
.seletor-timbre__opcao--ativa,
.seletor-timbre__opcao--ativa:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.seletor-timbre__icone {
    @apply text-sm;
}
/* #endregion */

/* #region Botão principal */
.seletor-timbre__botao {
    @apply transicao flex h-10 items-center gap-2 rounded-full border border-borda-forte bg-superficie-2/90 pr-4 pl-3 text-legenda font-semibold text-texto-2 shadow-elevada backdrop-blur-xl hover:bg-superficie-3 hover:text-texto;
}
.seletor-timbre__botao--aberto,
.seletor-timbre__botao--aberto:hover {
    @apply border-marca/60 bg-marca-escura text-white shadow-marca;
}
.seletor-timbre__spinner {
    @apply h-3.5 w-3.5 animate-spin text-marca-clara;
}
.seletor-timbre__spinner-trilha {
    @apply opacity-25;
}
.seletor-timbre__spinner-arco {
    @apply opacity-75;
}
.seletor-timbre__seta {
    @apply h-3 w-3 transition-transform duration-200;
}
.seletor-timbre__seta--aberta {
    @apply rotate-180;
}
/* #endregion */
</style>
