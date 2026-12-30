<script setup lang="ts">
import { computed } from 'vue'
import {
    NIVEIS_RITMO,
    ORIGENS_RITMO,
    RITMO_POR_ID,
    RITMOS,
    type IdRitmo,
    type OrigemRitmo,
    type Ritmo,
} from '../compartilhado/ritmos'

// #region Escolha da levada, agrupada por origem, com atalho para a página do ritmo
const props = defineProps<{ sugerido: IdRitmo; filtro?: (r: Ritmo) => boolean }>()
const escolhido = defineModel<IdRitmo>({ required: true })
const grupos = computed(() =>
    (Object.keys(ORIGENS_RITMO) as OrigemRitmo[])
        .map((origem) => ({
            rotulo: ORIGENS_RITMO[origem],
            ritmos: RITMOS.filter((r) => r.origem === origem && (props.filtro?.(r) ?? true)),
        }))
        .filter((g) => g.ritmos.length),
)
// #endregion
</script>

<template>
    <div class="seletor-ritmo">
        <label class="seletor-ritmo__campo">
            <span class="seletor-ritmo__rotulo">Ritmo · {{ NIVEIS_RITMO[RITMO_POR_ID[escolhido].nivel] }}</span>
            <select v-model="escolhido" class="seletor-ritmo__lista">
                <optgroup v-for="g in grupos" :key="g.rotulo" :label="g.rotulo">
                    <option v-for="r in g.ritmos" :key="r.id" :value="r.id">
                        {{ r.nome }}{{ r.id === sugerido ? ' (sugerido)' : '' }}
                    </option>
                </optgroup>
            </select>
        </label>
        <RouterLink :to="`/ritmos/${escolhido}`" class="seletor-ritmo__link">Aprender</RouterLink>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Rótulo e link na linha de cima, lista embaixo */
.seletor-ritmo {
    @apply relative;
}
.seletor-ritmo__campo {
    @apply flex min-w-0 flex-col gap-1;
}
.seletor-ritmo__rotulo {
    @apply flex h-10 items-center text-legenda text-texto-3;
}
.seletor-ritmo__lista {
    @apply h-10 w-full min-w-0 rounded-controle border border-borda bg-superficie-2 px-2 text-sm font-semibold text-texto;
}
.seletor-ritmo__link {
    @apply transicao absolute top-0 right-0 inline-flex h-10 items-center text-legenda font-semibold text-marca-clara hover:text-texto;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .seletor-ritmo__rotulo {
        @apply h-auto;
    }
    .seletor-ritmo__link {
        @apply static;
    }
}
/* #endregion */
</style>
