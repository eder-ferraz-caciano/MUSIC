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
    @apply fixed right-5 bottom-5 z-50 flex flex-col items-end gap-2;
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
    @apply flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 py-2 pr-4 pl-3 text-xs font-bold whitespace-nowrap text-zinc-300 shadow-xl transition-all hover:bg-zinc-700 hover:text-white;
}
.seletor-timbre__opcao--ativa,
.seletor-timbre__opcao--ativa:hover {
    @apply border-0 bg-purple-500 text-white shadow-purple-500/40 ring-1 ring-purple-400;
}
.seletor-timbre__icone {
    @apply text-sm;
}
/* #endregion */

/* #region Botão principal */
.seletor-timbre__botao {
    @apply flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-800 py-2.5 pr-4 pl-3 text-xs font-bold text-zinc-300 shadow-2xl transition-all hover:bg-zinc-700 hover:text-white;
}
.seletor-timbre__botao--aberto,
.seletor-timbre__botao--aberto:hover {
    @apply border-0 bg-purple-500 text-white shadow-purple-500/40 ring-1 ring-purple-400;
}
.seletor-timbre__spinner {
    @apply h-3.5 w-3.5 animate-spin text-purple-400;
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
