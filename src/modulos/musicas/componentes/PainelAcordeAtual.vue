<script setup lang="ts">
import { computed } from 'vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../../dicionario/dados/acordes'
import type { AcordeTocavel } from '../musicas.tipos'

// #region Acorde atual em destaque + próximo em prévia
const props = defineProps<{
    atual: AcordeTocavel
    proximo: AcordeTocavel | null
    /** Tempos restantes da contagem (0 = já tocando). */
    contagem: number
    tempoNoCompasso: number
    tempos: number
}>()
const preferencias = usePreferencias()
const acorde = computed(() => chordById[props.atual])
const acordeProximo = computed(() => (props.proximo ? chordById[props.proximo] : undefined))
// #endregion
</script>

<template>
    <section class="painel-acorde">
        <div class="painel-acorde__textos">
            <!-- Leitor de tela anuncia a contagem e o acorde que soa -->
            <div class="painel-acorde__anuncio" aria-live="polite" aria-atomic="true">
                <p class="painel-acorde__rotulo">{{ contagem > 0 ? `Prepare-se… ${contagem}` : 'Agora' }}</p>
                <p class="painel-acorde__nome">{{ preferencias.rotulo(atual) }}</p>
            </div>
            <ol class="painel-acorde__tempos" aria-hidden="true">
                <li
                    v-for="t in tempos"
                    :key="t"
                    class="painel-acorde__tempo"
                    :class="{ 'painel-acorde__tempo--ativo': t - 1 === tempoNoCompasso }"
                />
            </ol>
            <p class="painel-acorde__proximo">
                Próximo: <strong>{{ proximo ? preferencias.rotulo(proximo) : 'fim' }}</strong>
            </p>
        </div>
        <DiagramaAcorde v-if="acorde" class="painel-acorde__diagrama" :chord="acorde" size="md" playing />
        <!-- Desktop: o próximo acorde já aparece pequeno, para a mão se preparar -->
        <DiagramaAcorde v-if="acordeProximo" class="painel-acorde__diagrama-proximo" :chord="acordeProximo" size="sm" />
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Bloco de destaque (holofote âmbar no que soa agora) */
.painel-acorde {
    @apply flex items-center justify-between gap-4 rounded-painel border border-borda bg-superficie-1 p-3 sm:p-6 lg:grid lg:grid-cols-[minmax(12rem,auto)_auto_auto] lg:justify-center lg:gap-16;
}
.painel-acorde__textos {
    @apply flex min-w-0 flex-col gap-1;
}
.painel-acorde__anuncio {
    @apply flex flex-col gap-1;
}
.painel-acorde__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase tracking-wider;
}
.painel-acorde__nome {
    @apply text-[min(3rem,15vw)] leading-none font-bold text-destaque sm:text-7xl;
}
.painel-acorde__proximo {
    @apply text-legenda text-texto-2;
}
.painel-acorde__diagrama {
    @apply w-[min(8.5rem,42vw)] shrink-0 sm:w-40 lg:w-64;
}
.painel-acorde__diagrama-proximo {
    @apply hidden opacity-85 lg:flex lg:w-36;
}
/* #endregion */

/* #region Telas baixas (ex.: 1366×768): cartão mais baixo para a cifra aparecer sem rolar */
@media (min-width: 64rem) and (max-height: 50rem) {
    .painel-acorde {
        @apply py-3;
    }
    .painel-acorde__diagrama {
        @apply w-44;
    }
    .painel-acorde__diagrama-proximo {
        @apply w-28;
    }
    .painel-acorde__nome {
        @apply text-6xl;
    }
}
/* #endregion */

/* #region Celular deitado: cabe na coluna ao lado da cifra */
@media (height < 416px) and (min-width: 40rem) {
    .painel-acorde {
        @apply gap-2 p-2;
    }
    .painel-acorde__diagrama {
        @apply w-36;
    }
    .painel-acorde__nome {
        @apply text-4xl;
    }
}
/* #endregion */

/* #region Letra muito ampliada: textos em cima, desenho embaixo */
@media (width < 19rem) {
    .painel-acorde {
        @apply flex-col items-start;
    }
}
/* #endregion */

/* #region Pontos dos tempos do compasso */
.painel-acorde__tempos {
    @apply my-1 flex gap-1.5;
}
.painel-acorde__tempo {
    @apply h-2 w-[min(1.5rem,6vw)] rounded-full bg-superficie-3;
}
.painel-acorde__tempo--ativo {
    @apply bg-destaque;
}
/* #endregion */
</style>
