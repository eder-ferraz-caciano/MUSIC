<script setup lang="ts">
import { computed } from 'vue'
import GradeRitmo from '../../../componentes/GradeRitmo.vue'
import { cabeNoCompasso, NIVEIS_RITMO, ORIGENS_RITMO, RITMOS, type OrigemRitmo } from '../../../compartilhado/ritmos'
import type { UsoPlayerMusica } from '../usePlayerMusica'

// #region Ritmo da música: troca a levada e mostra a batida com o cursor
const props = defineProps<{ player: UsoPlayerMusica; celulaAtual: number }>()

const grupos = computed(() =>
    (Object.keys(ORIGENS_RITMO) as OrigemRitmo[])
        .map((origem) => ({
            rotulo: ORIGENS_RITMO[origem],
            ritmos: RITMOS.filter((r) => r.origem === origem && cabeNoCompasso(r, props.player.musica.compasso)),
        }))
        .filter((g) => g.ritmos.length),
)
const escolhido = computed({
    get: () => props.player.ritmoId.value,
    set: (id) => props.player.definirRitmo(id),
})
// #endregion
</script>

<template>
    <section class="ritmo-musica" aria-label="Ritmo da música">
        <div class="ritmo-musica__topo">
            <label class="ritmo-musica__campo">
                <span class="ritmo-musica__rotulo">Ritmo · {{ NIVEIS_RITMO[player.ritmo.value.nivel] }}</span>
                <select v-model="escolhido" class="ritmo-musica__seletor">
                    <optgroup v-for="g in grupos" :key="g.rotulo" :label="g.rotulo">
                        <option v-for="r in g.ritmos" :key="r.id" :value="r.id">
                            {{ r.nome }}{{ r.id === player.musica.ritmo ? ' (sugerido)' : '' }}
                        </option>
                    </optgroup>
                </select>
            </label>
            <RouterLink :to="`/ritmos/${player.ritmoId.value}`" class="ritmo-musica__link">Aprender</RouterLink>
        </div>
        <GradeRitmo :ritmo="player.ritmo.value" :celula-atual="celulaAtual" />
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão com o seletor e a grade */
.ritmo-musica {
    @apply flex min-w-0 flex-col gap-3 rounded-cartao border border-borda bg-superficie-1 p-3 sm:p-4;
}
.ritmo-musica__topo {
    @apply relative;
}
.ritmo-musica__campo {
    @apply flex min-w-0 flex-col gap-1;
}
.ritmo-musica__rotulo {
    @apply flex h-8 items-center text-legenda text-texto-3;
}
.ritmo-musica__seletor {
    @apply h-10 w-full min-w-0 rounded-controle border border-borda bg-superficie-2 px-2 text-sm font-semibold text-texto;
}
.ritmo-musica__link {
    @apply transicao absolute top-0 right-0 inline-flex h-8 items-center text-legenda font-semibold text-marca-clara hover:text-texto;
}
/* Celular: a legenda fica na página do ritmo ("Aprender"), para a cifra caber na tela */
@media (width < 40rem) {
    .ritmo-musica :deep(.grade-ritmo__legenda) {
        @apply hidden;
    }
}
/* #endregion */
</style>
