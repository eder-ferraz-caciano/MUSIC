<script setup lang="ts">
import { computed } from 'vue'
import BracoGuitarra from '../../../componentes/BracoGuitarra.vue'
import { pintarTons } from '../../../componentes/BracoGuitarra.tipos'
import { mod12, nomearNoTom, tonesInRange } from '../../../compartilhado/teoria'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import type { DictChord } from '../dados/acordes'
import { grafiaDoAcorde, tonicaDoAcorde } from '../dicionario.acordes'

// #region Todas as posições das notas do acorde nas casas 0–15 (já transpostas)
const props = defineProps<{ acorde: DictChord; semitons: number }>()

const CASAS = 15
const preferencias = usePreferencias()

const grafia = computed(() => grafiaDoAcorde(props.acorde, props.semitons))
const notas = computed(() => grafia.value.intervalos.map(grafia.value.nome))

const nomeDaCasa = computed(() => nomearNoTom(grafia.value.tonica, grafia.value.intervalos))

const notasBraco = computed(() =>
    pintarTons(
        tonesInRange(mod12(tonicaDoAcorde(props.acorde) + props.semitons), grafia.value.intervalos, [0, CASAS]),
        {
            raiz: { matiz: 'orange', enfase: 'raiz' },
            outras: { matiz: 'sky', enfase: 'normal' },
            nome: grafia.value.nome,
        },
    ),
)
// #endregion
</script>

<template>
    <section class="acorde-braco" aria-label="Acorde no braço inteiro">
        <!-- #region Legenda das notas (tônica primeiro) -->
        <p class="acorde-braco__legenda">
            <span class="acorde-braco__rotulo">Notas</span>
            <span
                v-for="(n, i) in notas"
                :key="n"
                class="acorde-braco__nota"
                :class="{ 'acorde-braco__nota--tonica': i === 0 }"
            >
                {{ preferencias.rotulo(n) }}
            </span>
        </p>
        <!-- #endregion -->
        <div class="acorde-braco__rolagem">
            <BracoGuitarra :active-notes="notasBraco" :nome-da-casa="nomeDaCasa" :frets="CASAS" />
        </div>
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Legenda e braço rolável */
.acorde-braco {
    @apply flex min-w-0 flex-col gap-2;
}
.acorde-braco__legenda {
    @apply flex flex-wrap items-center gap-1.5;
}
.acorde-braco__rotulo {
    @apply mr-1 text-sobretitulo text-texto-3 uppercase;
}
.acorde-braco__nota {
    @apply rounded-full border border-borda bg-superficie-1 px-2 py-0.5 font-mono text-legenda text-texto-2;
}
.acorde-braco__nota--tonica {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.acorde-braco__rolagem {
    @apply min-w-0;
}
/* #endregion */
</style>
