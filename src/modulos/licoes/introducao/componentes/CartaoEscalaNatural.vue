<script setup lang="ts">
import type { NotaBraco } from '../../../../componentes/BracoGuitarra.tipos'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'

// #region Dados

/** Escala de Dó maior (notas naturais) na 5ª corda, até a oitava. */
const notasDoMaior: NotaBraco[] = [
    { string: 5, fret: 3, label: 'C', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 5, label: 'D', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 7, label: 'E', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 8, label: 'F', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 10, label: 'G', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 12, label: 'A', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 14, label: 'B', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 15, label: 'C', matiz: 'blue', enfase: 'normal' }, // oitava
]

// #endregion
</script>

<template>
    <section class="cartao-escala">
        <div class="cartao-escala__brilho" aria-hidden="true"></div>

        <h3 class="cartao-escala__titulo">
            <span class="cartao-escala__barra" aria-hidden="true"></span>
            A Escala Natural: Dó Ré Mi Fá Sol Lá Si
        </h3>
        <p class="cartao-escala__texto">
            Vamos visualizar apenas as notas <strong>naturais</strong> (sem o sustenido) ocorrendo em sequência na
            <strong>5ª corda (A)</strong>.<br />
            Clique para ouvir: <strong>C</strong> (Dó, casa 3) → <strong>D</strong> (Ré, casa 5) →
            <strong>E</strong> (Mi, casa 7)... até chegar no <strong>C</strong> novamente (uma Oitava acima, casa 15).
        </p>

        <BracoGuitarra :active-notes="notasDoMaior" :frets="17" :show-all-notes="false" :interactive-notes="true" />
    </section>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Cartão da escala natural */
.cartao-escala {
    @apply relative mb-12 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6;
}
.cartao-escala__brilho {
    @apply absolute top-0 right-0 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl;
}
.cartao-escala__titulo {
    @apply mb-4 flex items-center gap-2 text-xl font-bold;
}
.cartao-escala__barra {
    @apply block h-8 w-2 rounded-full bg-blue-500;
}
.cartao-escala__texto {
    @apply mb-6 text-sm text-zinc-400;
}
/* #endregion */
</style>
