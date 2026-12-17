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
            <!-- #region Ritmos (rolagem horizontal no celular) -->
            <div class="ritmos" role="group" aria-label="Ritmo">
                <span class="barra-ritmo__rotulo" aria-hidden="true">Ritmo</span>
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
            <!-- #endregion -->

            <!-- #region Andamento + prévia -->
            <div class="barra-ritmo__lado">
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
                <p class="barra-ritmo__descricao">{{ ritmoAtual.desc }}</p>
                <button
                    type="button"
                    class="botao-previa"
                    :aria-label="'Ouvir prévia do ritmo ' + ritmoAtual.name"
                    @click="previaRitmo"
                >
                    <Play fill="currentColor" class="botao-previa__icone" aria-hidden="true" />
                    Prévia
                </button>
            </div>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Barra fixa translúcida logo abaixo do menu (h-14) */
.barra-ritmo {
    @apply sticky top-14 z-30 border-b border-borda bg-fundo/80 backdrop-blur-xl;
}
/* Celular: duas linhas curtas; desktop: uma linha só */
.barra-ritmo__conteudo {
    @apply conteiner flex max-w-7xl flex-col gap-1.5 py-2 lg:flex-row lg:items-center lg:gap-4;
}
.barra-ritmo__rotulo {
    @apply hidden shrink-0 self-center pr-1 text-sobretitulo text-texto-3 uppercase sm:inline;
}
.barra-ritmo__lado {
    @apply flex min-w-0 items-center gap-2 lg:shrink-0;
}
.barra-ritmo__descricao {
    @apply hidden min-w-0 flex-1 truncate text-legenda text-texto-3 sm:block lg:max-w-56;
}
/* #endregion */

/* #region Chips de ritmo */
.ritmos {
    @apply scrollbar-none -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1;
}
.ritmo {
    @apply transicao flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-borda bg-superficie-1 px-3 text-legenda font-semibold whitespace-nowrap text-texto-2 hover:border-borda-forte hover:text-texto;
}
.ritmo--ativo,
.ritmo--ativo:hover {
    @apply border-transparent bg-marca-escura text-white shadow-marca;
}
.ritmo__icone {
    @apply text-legenda;
}
/* #endregion */

/* #region Andamento (controle segmentado) */
.andamentos {
    @apply flex shrink-0 gap-0.5 rounded-full border border-borda bg-superficie-1 p-0.5;
}
.andamento {
    @apply transicao h-7 rounded-full px-2.5 text-legenda font-semibold text-texto-2 tabular-nums hover:text-texto;
}
.andamento--ativo,
.andamento--ativo:hover {
    @apply bg-marca-escura text-white shadow-marca;
}
/* #endregion */

/* #region Prévia */
.botao-previa {
    @apply transicao ml-auto flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-borda bg-superficie-2 px-3 text-legenda font-semibold text-texto hover:border-borda-forte hover:bg-superficie-3;
}
.botao-previa__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */
</style>
