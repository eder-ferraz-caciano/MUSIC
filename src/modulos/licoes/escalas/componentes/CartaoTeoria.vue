<script setup lang="ts">
import type { TeoriaEscala } from '../escalas.teoria'

// #region Entradas: texto de teoria da escala ativa
defineProps<{ teoria: TeoriaEscala }>()
// #endregion
</script>

<template>
    <div class="cartao-teoria">
        <!-- #region Cabeçalho: fórmula + caráter -->
        <div class="cartao-teoria__cabecalho">
            <div class="cartao-teoria__par">
                <span class="cartao-teoria__etiqueta">Fórmula</span>
                <span class="cartao-teoria__formula">{{ teoria.formula }}</span>
            </div>
            <span class="cartao-teoria__carater">{{ teoria.carater }}</span>
        </div>
        <!-- #endregion -->

        <!-- #region Como funciona -->
        <div class="cartao-teoria__corpo">
            <p class="cartao-teoria__subtitulo">Como funciona</p>
            <p class="cartao-teoria__texto">{{ teoria.segredo }}</p>
        </div>
        <!-- #endregion -->

        <!-- #region Rodapé: onde se usa + legenda -->
        <div class="cartao-teoria__rodape">
            <div class="cartao-teoria__par">
                <span class="cartao-teoria__etiqueta">Usa em</span>
                <span class="cartao-teoria__usos">{{ teoria.usadaEm }}</span>
            </div>
            <p class="cartao-teoria__legenda">🎯 Tônica colorida &nbsp;·&nbsp; 🟡 Nota especial</p>
        </div>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Moldura do cartão */
.cartao-teoria {
    @apply mt-6 overflow-hidden rounded-2xl border border-zinc-700/60 bg-zinc-950/60 text-sm;
}
.cartao-teoria__par {
    @apply flex flex-wrap items-center gap-2;
}
.cartao-teoria__etiqueta {
    @apply text-[10px] font-bold tracking-widest text-zinc-500 uppercase;
}
/* #endregion */

/* #region Cabeçalho */
.cartao-teoria__cabecalho {
    @apply flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/50 px-5 py-3;
}
.cartao-teoria__formula {
    @apply font-mono text-sm font-bold tracking-wide text-zinc-100;
}
.cartao-teoria__carater {
    @apply text-xs text-zinc-400 italic;
}
/* #endregion */

/* #region Corpo explicativo */
.cartao-teoria__corpo {
    @apply border-b border-zinc-800/60 px-5 py-4;
}
.cartao-teoria__subtitulo {
    @apply mb-1.5 text-xs font-bold tracking-widest text-zinc-500 uppercase;
}
.cartao-teoria__texto {
    @apply leading-relaxed text-zinc-300;
}
/* #endregion */

/* #region Rodapé */
.cartao-teoria__rodape {
    @apply flex flex-wrap items-center justify-between gap-3 px-5 py-3;
}
.cartao-teoria__usos {
    @apply text-zinc-400;
}
.cartao-teoria__legenda {
    @apply shrink-0 text-[10px] text-zinc-600;
}
/* #endregion */
</style>
