<script setup lang="ts">
import type { TeoriaEscala } from '../escalas.teoria'

// #region Entradas: texto de teoria da escala ativa
defineProps<{ teoria: TeoriaEscala }>()
// #endregion
</script>

<template>
    <!-- #region Lista de definições da escala -->
    <dl class="cartao-teoria">
        <div class="cartao-teoria__linha">
            <dt class="cartao-teoria__termo">Fórmula</dt>
            <dd class="cartao-teoria__formula">{{ teoria.formula }}</dd>
        </div>
        <div class="cartao-teoria__linha">
            <dt class="cartao-teoria__termo">Caráter</dt>
            <dd class="cartao-teoria__valor">{{ teoria.carater }}</dd>
        </div>
        <div class="cartao-teoria__linha">
            <dt class="cartao-teoria__termo">Usada em</dt>
            <dd class="cartao-teoria__valor">{{ teoria.usadaEm }}</dd>
        </div>
        <div class="cartao-teoria__linha">
            <dt class="cartao-teoria__termo">Segredo</dt>
            <dd class="cartao-teoria__texto">{{ teoria.segredo }}</dd>
        </div>
    </dl>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Moldura: linhas separadas; termo ao lado no desktop, acima no celular */
.cartao-teoria {
    @apply flex flex-col divide-y divide-borda rounded-controle border border-borda bg-superficie-2/60;
}
.cartao-teoria__linha {
    @apply flex flex-col gap-1 px-4 py-3 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4;
}
.cartao-teoria__termo {
    @apply pt-0.5 text-sobretitulo text-texto-3 uppercase;
}
/* #endregion */

/* #region Valores */
.cartao-teoria__formula {
    @apply font-mono text-sm font-semibold text-texto;
}
.cartao-teoria__valor {
    @apply text-sm text-texto-2;
}
.cartao-teoria__texto {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
