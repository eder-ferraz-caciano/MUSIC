<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import Pagina from '../../componentes/Pagina.vue'
import EstadoVazio from '../../componentes/EstadoVazio.vue'
import PlayerMusica from './componentes/PlayerMusica.vue'
import MicrofoneMusica from './componentes/MicrofoneMusica.vue'
import { musicaPorId } from './musicas.dados'
import { velocidadeDaQuery } from './musicas.player'

// #region Rota /musicas/:id?velocidade=50|75|100; modoMicrofone liga o avanço por reconhecimento (beta)
const props = defineProps<{ id: string; modoMicrofone?: boolean }>()
const musica = computed(() => musicaPorId(props.id))
const velocidade = velocidadeDaQuery(useRoute().query.velocidade) ?? 100
const microfone = ref(!!props.modoMicrofone)
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <RouterLink to="/musicas" class="tocar-musica__voltar">
            <ArrowLeft />
            Músicas
        </RouterLink>
        <PlayerMusica
            v-if="musica"
            :key="musica.id"
            :musica="musica"
            :modo-microfone="microfone"
            :velocidade="velocidade"
        >
            <!-- Reconhecimento (beta) recebe o player e chama avancarCompasso() -->
            <template #microfone="{ player }">
                <MicrofoneMusica v-model:ligado="microfone" :player="player" :musica-id="musica.id" />
            </template>
        </PlayerMusica>
        <EstadoVazio v-else cena="lupa" titulo="Música não encontrada" texto="Escolha outra na lista de músicas." />
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Link de volta à lista */
.tocar-musica__voltar {
    @apply transicao -mb-4 inline-flex items-center gap-1 self-start text-legenda text-texto-3 hover:text-texto sm:-mb-6;
}
.tocar-musica__voltar :deep(svg) {
    @apply h-4 w-4;
}
/* #endregion */
</style>
