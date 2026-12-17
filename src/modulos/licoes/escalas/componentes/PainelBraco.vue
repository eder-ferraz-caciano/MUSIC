<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import { estiloMatiz } from '../../../../compartilhado/tema/matizes'
import type { FretPosition } from '../../../../compartilhado/teoria'
import type { ScaleDef, ScaleShape } from '../escalas.dados'
import type { TeoriaEscala } from '../escalas.teoria'
import CartaoTeoria from './CartaoTeoria.vue'

// #region Entradas e eventos
const velocidadeMs = defineModel<number>('velocidade', { required: true })
defineProps<{
    escala: ScaleDef
    shape: ScaleShape
    rotuloTom: string
    casas: number
    notaTocando: FretPosition | null
    teoria: TeoriaEscala | null
}>()
const emit = defineEmits<{ tocar: [] }>()
// #endregion
</script>

<template>
    <div class="painel-braco" :style="estiloMatiz(escala.matiz)">
        <div class="painel-braco__brilho"></div>

        <div class="painel-braco__conteudo">
            <!-- #region Cabeçalho: nome do shape + controles de reprodução -->
            <div class="painel-braco__cabecalho">
                <div>
                    <h3 class="painel-braco__titulo">{{ escala.name }} — {{ rotuloTom }}</h3>
                    <p class="painel-braco__subtitulo">{{ shape.name }}</p>
                </div>

                <div class="painel-braco__controles">
                    <div class="velocidade">
                        <label for="escalas-velocidade" class="velocidade__rotulo">Velocidade</label>
                        <select
                            id="escalas-velocidade"
                            v-model="velocidadeMs"
                            class="velocidade__select"
                            aria-label="Velocidade"
                        >
                            <option :value="150">Rápido</option>
                            <option :value="300">Normal</option>
                            <option :value="600">Lento (Didático)</option>
                        </select>
                    </div>

                    <button type="button" class="botao-ouvir" @click="emit('tocar')">
                        <Play fill="currentColor" class="botao-ouvir__icone" aria-hidden="true" />
                        Ouvir e Ver
                    </button>
                </div>
            </div>
            <!-- #endregion -->

            <!-- #region Braço e teoria -->
            <BracoGuitarra
                :active-notes="shape.notes"
                :frets="casas"
                :playing-note="notaTocando"
                :interactive-notes="true"
            />

            <CartaoTeoria v-if="teoria" :teoria="teoria" />
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Moldura do painel com brilho no matiz da escala */
.painel-braco {
    @apply relative mb-12 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl;
}
.painel-braco__brilho {
    @apply pointer-events-none absolute -inset-14 opacity-20 blur-3xl transition-colors duration-1000;
    background-color: var(--matiz-600);
}
.painel-braco__conteudo {
    @apply relative z-10;
}
/* #endregion */

/* #region Cabeçalho */
.painel-braco__cabecalho {
    @apply mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center;
}
.painel-braco__titulo {
    @apply text-xl font-bold;
}
.painel-braco__subtitulo {
    @apply mt-1 text-sm text-zinc-400;
}
.painel-braco__controles {
    @apply flex items-center gap-3;
}
/* #endregion */

/* #region Seletor de velocidade */
.velocidade {
    @apply flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800/50 px-4 py-2;
}
.velocidade__rotulo {
    @apply hidden text-xs font-bold text-zinc-400 uppercase sm:inline;
}
.velocidade__select {
    @apply cursor-pointer bg-transparent text-sm font-bold text-zinc-300 focus:outline-none;
}
/* #endregion */

/* #region Botão de tocar a escala */
.botao-ouvir {
    @apply flex transform items-center gap-2 rounded-full bg-zinc-800 px-5 py-2.5 text-sm font-bold shadow-lg transition-all hover:scale-105 hover:bg-zinc-700;
}
.botao-ouvir__icone {
    @apply h-4 w-4;
}
/* #endregion */
</style>
