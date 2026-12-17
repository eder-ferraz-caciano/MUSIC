<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import { RHYTHMS } from '../dados/ritmos'
import { OPCOES_TEMPO, useEstadoDicionario } from '../dicionario.estado'

// #region Estado compartilhado: ritmo e andamento valem para as duas abas
const { ritmoId, andamento, ritmoAtual, previaRitmo } = useEstadoDicionario()
// #endregion
</script>

<template>
    <div class="barra-ritmo">
        <div class="barra-ritmo__conteudo">
            <!-- #region Linha de ritmo -->
            <div class="linha">
                <div class="linha__rotulo">
                    <span class="linha__marca linha__marca--ritmo"></span>
                    Ritmo
                </div>
                <span class="linha__marca-movel linha__marca--ritmo" aria-hidden="true"></span>

                <div class="ritmos" role="group" aria-label="Ritmo">
                    <button
                        v-for="r in RHYTHMS"
                        :key="r.id"
                        type="button"
                        :title="r.desc"
                        class="ritmo"
                        :class="{ 'ritmo--ativo': ritmoId === r.id }"
                        :aria-pressed="ritmoId === r.id"
                        @click="ritmoId = r.id"
                    >
                        <span class="ritmo__icone" aria-hidden="true">{{ r.icon }}</span>
                        {{ r.name }}
                    </button>
                </div>

                <button
                    type="button"
                    class="botao-previa"
                    :aria-label="'Ouvir prévia do ritmo ' + ritmoAtual.name"
                    @click="previaRitmo"
                >
                    <Play fill="currentColor" class="botao-previa__icone" aria-hidden="true" />
                    <span class="botao-previa__rotulo">Preview</span>
                </button>
            </div>
            <!-- #endregion -->

            <!-- #region Linha de andamento -->
            <div class="linha linha--tempo">
                <div class="linha__rotulo">
                    <span class="linha__marca linha__marca--tempo"></span>
                    Tempo
                </div>
                <span class="linha__marca-movel linha__marca--tempo" aria-hidden="true"></span>

                <div class="andamentos" role="group" aria-label="Andamento">
                    <button
                        v-for="t in OPCOES_TEMPO"
                        :key="t.valor"
                        type="button"
                        class="andamento"
                        :class="{ 'andamento--ativo': andamento === t.valor }"
                        :aria-pressed="andamento === t.valor"
                        @click="andamento = t.valor"
                    >
                        {{ t.rotulo }}
                    </button>
                </div>
                <p class="linha__descricao">{{ ritmoAtual.desc }}</p>
            </div>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Barra fixa de ritmo e andamento */
.barra-ritmo {
    @apply sticky top-[120px] z-20 border-b border-zinc-800/60 bg-zinc-950/85 backdrop-blur-md;
}
.barra-ritmo__conteudo {
    @apply mx-auto max-w-[1600px] space-y-2 px-3 py-2 sm:px-8 sm:py-3;
}
/* #endregion */

/* #region Linha com rótulo (desktop) ou só marca colorida (celular) */
.linha {
    @apply flex items-center gap-2 sm:gap-3;
}
.linha--tempo {
    @apply min-w-0 gap-2 sm:gap-2;
}
.linha__rotulo {
    @apply hidden shrink-0 items-center gap-2 text-xs font-bold tracking-wider text-zinc-400 uppercase sm:flex;
}
.linha__marca {
    @apply h-4 w-1 rounded-full;
}
.linha__marca-movel {
    @apply h-5 w-1 shrink-0 rounded-full sm:hidden;
}
.linha__marca--ritmo {
    @apply bg-purple-500;
}
.linha__marca--tempo {
    @apply bg-amber-500;
}
.linha__descricao {
    @apply ml-2 hidden truncate text-[11px] text-zinc-500 italic sm:block;
}
/* #endregion */

/* #region Botões de ritmo */
.ritmos {
    @apply scrollbar-none -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 sm:flex-wrap;
}
.ritmo {
    @apply flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-bold text-zinc-400 transition-all hover:border-zinc-600 hover:text-white sm:px-3;
}
.ritmo--ativo,
.ritmo--ativo:hover {
    @apply border-purple-400 bg-purple-500 text-white shadow-lg shadow-purple-500/30;
}
.ritmo__icone {
    @apply text-sm;
}
/* #endregion */

/* #region Prévia */
.botao-previa {
    @apply flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1.5 text-xs font-bold whitespace-nowrap text-zinc-200 transition-all hover:bg-zinc-700 sm:px-3;
}
.botao-previa__icone {
    @apply h-3.5 w-3.5;
}
.botao-previa__rotulo {
    @apply hidden sm:inline;
}
/* #endregion */

/* #region Andamento */
.andamentos {
    @apply flex shrink-0 gap-1 rounded-full border border-zinc-800 bg-zinc-900 p-1;
}
.andamento {
    @apply rounded-full px-2.5 py-1 text-[11px] font-bold text-zinc-400 transition-all hover:text-white sm:px-3;
}
.andamento--ativo,
.andamento--ativo:hover {
    @apply bg-amber-500 text-zinc-950 shadow;
}
/* #endregion */
</style>
