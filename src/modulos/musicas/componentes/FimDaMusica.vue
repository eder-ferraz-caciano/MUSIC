<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { useRoute } from 'vue-router'
import { trazerParaVista } from '../../../compartilhado/rolagem'
import { PartyPopper } from 'lucide-vue-next'

// #region Fim da música: o que aconteceu e para onde ir (quem veio da trilha volta ao dia)
const props = defineProps<{ inteira: boolean }>()
const dia = /^[1-7]$/.exec(String(useRoute().query.dia))?.[0]
const texto = computed(() =>
    props.inteira ? 'Você tocou a música inteira!' : 'Fim da música. Toque desde o início para ela contar.',
)

// Quem rolou a cifra (ou usa letra grande) também vê o aviso
const cartao = useTemplateRef('cartao')
onMounted(() => cartao.value && trazerParaVista(cartao.value, cartao.value, '.controles, .menu-topo__nav'))
// #endregion
</script>

<template>
    <section ref="cartao" class="fim-musica">
        <PartyPopper v-if="inteira" class="fim-musica__icone" aria-hidden="true" />
        <p class="fim-musica__texto" role="status">{{ texto }}</p>
        <RouterLink :to="dia ? `/trilha/dia/${dia}` : '/musicas'" class="fim-musica__link">
            {{ dia ? `Voltar ao Dia ${dia}` : 'Escolher outra música' }}
        </RouterLink>
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão no lugar do acorde da vez */
.fim-musica {
    @apply flex flex-wrap items-center gap-3 rounded-cartao border border-sucesso/40 bg-superficie-1 p-4;
}
.fim-musica__icone {
    @apply h-6 w-6 shrink-0 text-sucesso;
}
.fim-musica__texto {
    @apply min-w-0 flex-[1_1_10rem] font-bold text-texto;
}
.fim-musica__link {
    @apply transicao inline-flex min-h-11 items-center rounded-controle bg-marca px-4 text-sm font-bold text-tinta hover:bg-marca-clara;
}
/* Letra muito ampliada no celular: texto e botão cabem acima dos controles */
@media (width < 19rem) {
    .fim-musica {
        @apply gap-2 p-2;
    }
    .fim-musica__icone {
        @apply hidden;
    }
    .fim-musica__texto,
    .fim-musica__link {
        @apply leading-tight;
        font-size: min(1rem, 6vw);
    }
}
/* #endregion */
</style>
