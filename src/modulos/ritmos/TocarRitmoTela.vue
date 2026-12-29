<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'
import Pagina from '../../componentes/Pagina.vue'
import EstadoVazio from '../../componentes/EstadoVazio.vue'
import { ritmoPorId } from '../../compartilhado/ritmos'
import PlayerRitmo from './componentes/PlayerRitmo.vue'

// #region Rota /ritmos/:id
const props = defineProps<{ id: string }>()
const ritmo = computed(() => ritmoPorId(props.id))
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <RouterLink to="/ritmos" class="tocar-ritmo__voltar">
            <ArrowLeft aria-hidden="true" />
            Ritmos
        </RouterLink>
        <!-- A chave recria o player ao passar para o próximo ritmo -->
        <PlayerRitmo v-if="ritmo" :key="ritmo.id" :ritmo="ritmo" />
        <EstadoVazio v-else cena="lupa" titulo="Ritmo não encontrado" texto="Escolha outro na lista de ritmos." />
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Link de volta à lista */
.tocar-ritmo__voltar {
    @apply transicao -mb-4 inline-flex min-h-9 items-center gap-1 self-start text-legenda text-texto-3 hover:text-texto sm:-mb-6;
}
.tocar-ritmo__voltar :deep(svg) {
    @apply h-4 w-4;
}
/* #endregion */
</style>
