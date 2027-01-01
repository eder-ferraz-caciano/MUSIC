<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Activity, AudioLines, Gauge, Target } from 'lucide-vue-next'

// #region Ferramentas do módulo Praticar (links entre as telas irmãs)
const ferramentas = [
    { rotulo: 'Treino', rota: '/praticar/treino', icone: Target },
    { rotulo: 'Afinador', rota: '/praticar/afinador', icone: Gauge },
    { rotulo: 'Metrônomo', rota: '/praticar/metronomo', icone: Activity },
    { rotulo: 'Reconhecer (beta)', rota: '/praticar/reconhecer', icone: AudioLines },
] as const

// No celular o trilho rola: traz o link ativo para a vista
const trilho = ref<HTMLElement>()
onMounted(() => trilho.value?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }))
// #endregion
</script>

<template>
    <nav ref="trilho" class="navegacao-pratica" aria-label="Ferramentas de prática">
        <RouterLink
            v-for="f in ferramentas"
            :key="f.rota"
            :to="f.rota"
            class="navegacao-pratica__link"
            active-class="navegacao-pratica__link--ativo"
        >
            <component :is="f.icone" class="navegacao-pratica__icone" aria-hidden="true" />
            <span>{{ f.rotulo }}</span>
        </RouterLink>
    </nav>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Trilho de links em pílula (mesmo visual de Abas) */
.navegacao-pratica {
    @apply inline-flex max-w-full scrollbar-none gap-1 self-start overflow-x-auto rounded-full border border-borda bg-superficie-1 p-1;
}
.navegacao-pratica__link {
    @apply transicao flex h-10 shrink-0 items-center whitespace-nowrap gap-2 rounded-full px-4 text-legenda font-semibold text-texto-2 hover:text-texto;
}
.navegacao-pratica__link--ativo,
.navegacao-pratica__link--ativo:hover {
    @apply bg-marca-escura text-white shadow-marca;
}
.navegacao-pratica__icone {
    @apply h-3.5 w-3.5;
}

/* Celular: só o texto, para as quatro ferramentas caberem */
@media (width < 30rem) {
    .navegacao-pratica {
        @apply gap-0;
    }
    .navegacao-pratica__link {
        @apply px-1.5;
    }
    .navegacao-pratica__icone {
        @apply hidden;
    }
}
/* Letra muito ampliada no celular: o nome cabe inteiro na faixa */
@media (width < 19rem) {
    .navegacao-pratica__link {
        @apply gap-1 px-1.5;
        font-size: min(0.8125rem, 6.5vw);
    }
}
/* #endregion */
</style>
