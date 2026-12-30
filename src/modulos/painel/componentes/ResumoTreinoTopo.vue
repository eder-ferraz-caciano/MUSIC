<script setup lang="ts">
import { META_SEMANAL } from '../../../compartilhado/treino/sequencia'
import { rotuloMetaDiaria, UNIDADE_CURSO } from '../../../compartilhado/treino/meta'
import { computed } from 'vue'
import { Flame, GraduationCap, RotateCcw, Target } from 'lucide-vue-next'
import { CURSOS } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { useEstatisticasTreino } from '../../../compartilhado/treino/estatisticas.estado'

// #region Resumo do treino no topo do Painel: visível sem rolar no celular
const estatisticas = useEstatisticasTreino()
// Sequência única do app (trilha + treino), a mesma do cartão da jornada
const jornada = useJornada()
// Quem estuda teclado ou voz vê também as aulas do curso
const preferencias = usePreferencias()
const aprendizados = useAprendizados()
const curso = computed(() => (preferencias.curso ? CURSOS[preferencias.curso] : null))
const destino = computed(() => (curso.value ? aprendizados.rotaContinuar(curso.value.id) : '/praticar/treino'))
const rotulo = computed(() =>
    curso.value ? `Seu curso de ${curso.value.titulo}: abrir a aula` : 'Seu treino de hoje: abrir o treino',
)
// #endregion
</script>

<template>
    <RouterLink :to="destino" class="resumo-topo" :aria-label="rotulo">
        <span class="resumo-topo__item resumo-topo__item--sequencia">
            <Flame class="resumo-topo__icone" aria-hidden="true" />
            {{ Math.min(jornada.diasNaSemanaAtual, META_SEMANAL) }}/{{ META_SEMANAL }} dias na semana
        </span>
        <span v-if="curso" class="resumo-topo__item">
            <GraduationCap class="resumo-topo__icone" aria-hidden="true" />
            {{ curso.titulo }}: {{ aprendizados.totalConcluidas(curso.id) }} de {{ curso.aulas.length }} aulas
        </span>
        <span class="resumo-topo__item">
            <Target class="resumo-topo__icone" aria-hidden="true" />
            {{
                rotuloMetaDiaria(estatisticas.respostasHoje, estatisticas.dados.meta, curso ? UNIDADE_CURSO : undefined)
            }}
        </span>
        <span v-if="!curso && estatisticas.revisaoHoje.length" class="resumo-topo__item">
            <RotateCcw class="resumo-topo__icone" aria-hidden="true" />
            {{ estatisticas.revisaoHoje.length }} para revisar
        </span>
    </RouterLink>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Faixa de chips clicável */
.resumo-topo {
    @apply transicao flex flex-wrap items-center gap-2 self-start rounded-full border border-borda bg-superficie-1 px-3 py-1.5 hover:border-borda-forte;
}
.resumo-topo__item {
    @apply flex items-center gap-1.5 text-legenda font-semibold text-texto-2;
}
.resumo-topo__item--sequencia {
    @apply text-destaque;
}
.resumo-topo__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */
</style>
