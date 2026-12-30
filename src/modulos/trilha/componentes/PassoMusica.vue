<script setup lang="ts">
import { Check, Music } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Botao from '../../../componentes/Botao.vue'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { idMusicaDaRota, linkMusica } from '../trilha.regras'

// #region Passo final: abrir a música (50%) e concluir só depois de tocá-la inteira
const props = defineProps<{ texto: string[]; rota: string }>()
const emit = defineEmits<{ concluir: [] }>()
const jornada = useJornada()
const dia = String(useRoute().params.dia ?? '')
// O player marca a música quando ela toca inteira
const tocada = computed(() => jornada.musicaConcluida(idMusicaDaRota(props.rota)))
// #endregion
</script>

<template>
    <div class="passo-musica">
        <p v-for="(t, i) in texto" :key="i" class="passo-musica__texto">{{ t }}</p>
        <div class="passo-musica__acoes">
            <RouterLink :to="linkMusica(rota, dia)" class="passo-musica__link">
                <Music aria-hidden="true" class="passo-musica__icone" />
                Abrir a música
            </RouterLink>
            <Botao :disabled="!tocada" @click="tocada && emit('concluir')">
                <Check aria-hidden="true" />
                Concluir passo
            </Botao>
        </div>
        <p class="passo-musica__situacao" aria-live="polite">
            {{ tocada ? 'Música tocada inteira. Pode concluir!' : 'Toque a música inteira para concluir.' }}
        </p>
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
.passo-musica__situacao {
    @apply text-legenda font-semibold text-texto-3;
}
.passo-musica__icone {
    @apply h-5 w-5;
}
/* #endregion */
</style>
