<script setup lang="ts">
import { Check, Music } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'

// #region Passo final: abrir a música e marcar como tocada
defineProps<{ texto: string[]; rota: string }>()
const emit = defineEmits<{ concluir: [] }>()
// #endregion
</script>

<template>
    <div class="passo-musica">
        <p v-for="(t, i) in texto" :key="i" class="passo-musica__texto">{{ t }}</p>
        <div class="passo-musica__acoes">
            <RouterLink :to="rota" class="passo-musica__link">
                <Music aria-hidden="true" class="passo-musica__icone" />
                Abrir a música
            </RouterLink>
            <Botao @click="emit('concluir')">
                <Check aria-hidden="true" />
                Já toquei inteira
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Texto e chamada para a música */
.passo-musica {
    @apply flex flex-col gap-4;
}
.passo-musica__texto {
    @apply text-corpo text-texto-2;
}
.passo-musica__acoes {
    @apply flex flex-wrap items-center gap-3;
}
.passo-musica__link {
    @apply transicao inline-flex h-12 items-center gap-2 rounded-controle bg-marca-escura px-5 font-semibold text-white shadow-marca hover:bg-marca;
}
.passo-musica__icone {
    @apply h-5 w-5;
}
/* #endregion */
</style>
