<script setup lang="ts">
import { computed } from 'vue'
import { CircleCheck, Play } from 'lucide-vue-next'
import Cartao from '../../../componentes/Cartao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { BATIDAS } from '../../../compartilhado/batidas'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import type { Musica } from '../musicas.tipos'

// #region Cartão de uma música da lista
const props = defineProps<{ musica: Musica }>()
const preferencias = usePreferencias()
const jornada = useJornada()
// Já tocada inteira (registrada pelo player)
const tocada = computed(() => jornada.dados.musicas.includes(props.musica.id))
const NIVEIS = ['', 'Iniciante', 'Básico', 'Intermediário'] as const
// #endregion
</script>

<template>
    <Cartao class="cartao-musica">
        <p class="cartao-musica__meta">{{ NIVEIS[musica.nivel] }} · {{ musica.compasso }}/4 · {{ musica.bpm }} bpm</p>
        <h3 class="cartao-musica__titulo">{{ musica.titulo }}</h3>
        <p v-if="tocada" class="cartao-musica__tocada"><CircleCheck aria-hidden="true" />Tocada inteira</p>
        <p class="cartao-musica__origem">{{ musica.origem }}</p>
        <ul class="cartao-musica__acordes">
            <li v-for="a in musica.acordes" :key="a" class="cartao-musica__acorde">{{ preferencias.rotulo(a) }}</li>
        </ul>
        <footer class="cartao-musica__rodape">
            <span class="cartao-musica__batida">Batida: {{ BATIDAS[musica.batida].nome }}</span>
            <RouterLink :to="`/musicas/${musica.id}`" class="cartao-musica__tocar">
                <Play />
                Tocar
            </RouterLink>
        </footer>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Textos */
.cartao-musica {
    @apply gap-2;
}
.cartao-musica__meta {
    @apply text-sobretitulo text-texto-3 tabular-nums;
}
.cartao-musica__titulo {
    @apply text-subtitulo text-texto;
}
.cartao-musica__tocada {
    @apply inline-flex items-center gap-1 text-legenda font-semibold text-sucesso;
}
.cartao-musica__tocada :deep(svg) {
    @apply h-4 w-4;
}
.cartao-musica__origem {
    @apply text-legenda text-texto-2;
}
/* #endregion */

/* #region Acordes em pílulas */
.cartao-musica__acordes {
    @apply flex flex-wrap gap-2;
}
.cartao-musica__acorde {
    @apply rounded-full border border-borda-forte bg-superficie-2 px-3 py-0.5 text-legenda font-semibold text-texto;
}
/* #endregion */

/* #region Rodapé com ação de tocar */
.cartao-musica__rodape {
    @apply mt-auto flex items-center justify-between gap-3 border-t border-borda pt-3;
}
.cartao-musica__batida {
    @apply text-legenda text-texto-3;
}
.cartao-musica__tocar {
    @apply transicao inline-flex h-9 items-center gap-2 rounded-controle bg-marca-escura px-3 text-legenda font-semibold text-white hover:bg-marca;
}
.cartao-musica__tocar :deep(svg) {
    @apply h-4 w-4;
}
/* #endregion */
</style>
