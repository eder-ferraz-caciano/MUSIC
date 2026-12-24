<script setup lang="ts">
import { Award } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { CONQUISTAS } from '../../../compartilhado/jornada/jornada'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'

// #region Conquistas: até 3 recentes, expansível para todas
const jornada = useJornada()
const todas = ref(false)
const lista = computed(() => (todas.value ? CONQUISTAS : jornada.recentes))
const ganha = (id: string) => !!jornada.dados.conquistas[id]
// #endregion
</script>

<template>
    <div class="conquistas">
        <p v-if="!lista.length" class="conquistas__vazio">Conclua passos da trilha para ganhar conquistas.</p>
        <ul v-else id="lista-conquistas" class="conquistas__lista">
            <li
                v-for="c in lista"
                :key="c.id"
                class="conquistas__item"
                :class="{ 'conquistas__item--bloqueada': !ganha(c.id) }"
                :title="c.descricao"
            >
                <Award class="conquistas__icone" aria-hidden="true" />
                {{ c.titulo }}<span v-if="!ganha(c.id)" class="sr-only"> (bloqueada)</span>
            </li>
        </ul>
        <button
            type="button"
            class="conquistas__alternar"
            aria-controls="lista-conquistas"
            :aria-expanded="todas"
            @click="todas = !todas"
        >
            {{ todas ? 'Ver recentes' : `Ver todas (${CONQUISTAS.length})` }}
        </button>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Chips de conquista */
.conquistas {
    @apply flex flex-wrap items-center gap-2;
}
.conquistas__vazio {
    @apply text-legenda text-texto-3;
}
.conquistas__lista {
    @apply flex flex-wrap gap-2;
}
.conquistas__item {
    @apply flex items-center gap-1.5 rounded-full border border-destaque/40 bg-destaque/10 px-3 py-1 text-legenda font-semibold text-destaque;
}
.conquistas__item--bloqueada {
    @apply border-borda bg-transparent text-texto-3;
}
.conquistas__icone {
    @apply h-3.5 w-3.5;
}
.conquistas__alternar {
    @apply alvo-toque cursor-pointer self-start text-legenda font-semibold text-marca-clara hover:underline;
}
/* #endregion */
</style>
