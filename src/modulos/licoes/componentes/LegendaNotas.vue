<script setup lang="ts">
import { estiloMatiz, type Matiz } from '../../../compartilhado/tema/matizes'

// #region Itens da legenda (cor vem do matiz usado no braço)
defineProps<{ itens: { rotulo: string; matiz: Matiz }[]; dica?: string }>()
// #endregion
</script>

<template>
    <div class="legenda-notas">
        <ul class="legenda-notas__lista">
            <li v-for="item in itens" :key="item.rotulo" class="legenda-notas__item" :style="estiloMatiz(item.matiz)">
                <span class="legenda-notas__ponto" aria-hidden="true"></span>
                {{ item.rotulo }}
            </li>
        </ul>
        <p v-if="dica" class="legenda-notas__dica">{{ dica }}</p>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Legenda: pontos + texto, quebra em várias linhas no celular */
.legenda-notas {
    @apply flex flex-col gap-2;
}
.legenda-notas__lista {
    @apply flex flex-wrap gap-x-4 gap-y-2;
}
.legenda-notas__item {
    @apply flex items-center gap-1.5 text-legenda text-texto-3;
}
.legenda-notas__ponto {
    @apply h-2.5 w-2.5 shrink-0 rounded-full;
    background-color: var(--matiz-500);
}
.legenda-notas__dica {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
