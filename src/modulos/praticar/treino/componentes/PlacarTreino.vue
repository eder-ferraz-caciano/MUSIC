<script setup lang="ts">
// #region Placar: acertos, sequência e semana flexível (fonte única: jornada)
import { Flame } from 'lucide-vue-next'
import { useJornada } from '../../../../compartilhado/jornada/jornada.estado'
import { META_SEMANAL } from '../../../../compartilhado/treino/sequencia'
import BarraMeta from '../../../../componentes/BarraMeta.vue'

defineProps<{
    acertos: number
    tentativas: number
    sequencia: number
    melhor: number
    respostasHoje: number
    meta: number
}>()
const jornada = useJornada()
// #endregion
</script>

<template>
    <div class="placar">
        <dl class="placar__numeros">
            <div class="placar__item">
                <dt class="placar__rotulo">Acertos</dt>
                <dd class="placar__valor">{{ acertos }}/{{ tentativas }}</dd>
            </div>
            <div class="placar__item">
                <dt class="placar__rotulo">Sequência</dt>
                <dd class="placar__valor">{{ sequencia }}</dd>
            </div>
            <div class="placar__item">
                <dt class="placar__rotulo">Melhor</dt>
                <dd class="placar__valor">{{ melhor }}</dd>
            </div>
            <div class="placar__item">
                <dt class="placar__rotulo">Semana</dt>
                <dd class="placar__valor placar__valor--fogo">
                    <Flame class="placar__icone" aria-hidden="true" />
                    {{ Math.min(jornada.diasNaSemanaAtual, META_SEMANAL) }}/{{ META_SEMANAL }} dias
                </dd>
            </div>
        </dl>
        <BarraMeta :feitas="respostasHoje" :meta="meta" />
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Grade de 4 números (2 colunas no celular) */
.placar {
    @apply flex flex-col gap-3;
}
.placar__numeros {
    @apply grid grid-cols-2 gap-3 sm:grid-cols-4;
}
.placar__item {
    @apply rounded-controle border border-borda bg-superficie-2 px-3 py-2;
}
.placar__rotulo {
    @apply text-legenda text-texto-3;
}
.placar__valor {
    @apply text-titulo text-texto tabular-nums;
}
.placar__valor--fogo {
    @apply flex items-center gap-1 text-destaque;
}
.placar__icone {
    @apply size-5;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .placar__numeros {
        @apply grid-cols-1;
    }
}
/* #endregion */
</style>
