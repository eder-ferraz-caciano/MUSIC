<script setup lang="ts">
import { META_SEMANAL } from '../../../compartilhado/treino/sequencia'
import { Check, Flame, Play } from 'lucide-vue-next'
import { computed } from 'vue'
import Cartao from '../../../componentes/Cartao.vue'
import { diaLiberado, TOTAL_DIAS_TRILHA } from '../../../compartilhado/jornada/jornada'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { trilhaDo } from '../../trilha/trilha.dados'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import ConquistasJornada from './ConquistasJornada.vue'

// #region Jornada de 7 dias: dias, continuar, nível/XP, sequência e conquistas
const jornada = useJornada()
const preferencias = usePreferencias()
const trilha = computed(() => trilhaDo(preferencias.instrumento, preferencias.notacao))

// Dias nunca trancam: os seguintes só são "recomendados depois"
type SituacaoDia = 'concluido' | 'pulado' | 'hoje' | 'liberado' | 'depois'
const situacao = (dia: number): SituacaoDia => {
    const feitos = jornada.dados.diasConcluidos
    if (feitos.includes(dia)) return 'concluido'
    if (jornada.dados.diasPulados.includes(dia)) return 'pulado'
    if (dia === jornada.proximoDia) return 'hoje'
    return diaLiberado(dia, jornada.vencidos) ? 'liberado' : 'depois'
}
const ROTULO: Record<SituacaoDia, string> = {
    concluido: 'concluído',
    pulado: 'pulado pelo diagnóstico (pode revisar)',
    hoje: 'próximo',
    liberado: 'liberado',
    depois: 'recomendado depois do dia anterior',
}

// Quem pulou dias no começo já toca: não promete a "primeira música"
const completa = computed(() => jornada.vencidos.length >= TOTAL_DIAS_TRILHA)
const titulo = computed(() => {
    if (completa.value)
        return jornada.dados.diasPulados.length
            ? 'Sua jornada: você chegou ao fim da trilha'
            : 'Sua jornada: os 7 dias estão completos'
    return jornada.dados.diasPulados.length
        ? 'Sua jornada: do seu ponto às músicas no tempo'
        : 'Sua jornada: toque sua primeira música em 7 dias'
})

const percentualXp = computed(() => Math.round((jornada.nivel.atual / jornada.nivel.necessario) * 100))
// #endregion
</script>

<template>
    <Cartao variante="destaque" :titulo="titulo" :subtitulo="jornada.frase">
        <template #acoes>
            <RouterLink :to="completa ? '/musicas' : `/trilha/dia/${jornada.proximoDia}`" class="jornada__continuar">
                <Play class="jornada__icone" aria-hidden="true" />
                {{ completa ? 'Escolher uma música' : `Continuar: Dia ${jornada.proximoDia}` }}
            </RouterLink>
        </template>

        <!-- #region Os 7 dias -->
        <ol class="jornada__dias" aria-label="Dias da trilha">
            <li v-for="d in trilha" :key="d.dia" class="jornada__dia-item">
                <RouterLink
                    :to="`/trilha/dia/${d.dia}`"
                    class="jornada__dia"
                    :class="`jornada__dia--${situacao(d.dia)}`"
                    :aria-label="`Dia ${d.dia}: ${d.titulo} (${ROTULO[situacao(d.dia)]})`"
                    :title="d.titulo"
                >
                    <Check
                        v-if="situacao(d.dia) === 'concluido' || situacao(d.dia) === 'pulado'"
                        class="jornada__icone"
                        aria-hidden="true"
                    />
                    <span v-else>{{ d.dia }}</span>
                </RouterLink>
            </li>
        </ol>
        <!-- #endregion -->

        <!-- #region Nível, XP e sequência -->
        <div class="jornada__status">
            <span class="jornada__nivel">Nível {{ jornada.nivel.nivel }}</span>
            <div
                class="jornada__trilho"
                role="progressbar"
                :aria-label="`XP do nível: ${jornada.nivel.atual} de ${jornada.nivel.necessario}`"
                :aria-valuenow="jornada.nivel.atual"
                aria-valuemin="0"
                :aria-valuemax="jornada.nivel.necessario"
            >
                <div class="jornada__barra" :style="{ width: `${percentualXp}%` }"></div>
            </div>
            <span class="jornada__xp">{{ jornada.nivel.atual }}/{{ jornada.nivel.necessario }} XP</span>
            <span class="jornada__sequencia">
                <Flame class="jornada__icone" aria-hidden="true" />
                {{ Math.min(jornada.diasNaSemanaAtual, META_SEMANAL) }}/{{ META_SEMANAL }} dias na semana
            </span>
        </div>
        <!-- #endregion -->

        <ConquistasJornada />
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Botão continuar */
.jornada__continuar {
    @apply transicao alvo-toque gap-2 rounded-controle bg-marca-escura px-4 text-sm font-semibold text-white shadow-marca hover:bg-marca;
}
.jornada__icone {
    @apply h-4 w-4 shrink-0;
}
/* #endregion */

/* #region Dias (7 bolinhas, cabem em 375px) */
.jornada__dias {
    @apply grid grid-cols-7 gap-1.5 max-[24rem]:grid-cols-4 sm:max-w-md sm:gap-2;
}
.jornada__dia-item {
    @apply flex;
}
.jornada__dia {
    @apply transicao flex aspect-square w-full items-center justify-center rounded-full border text-sm font-bold;
}
.jornada__dia--concluido {
    @apply border-sucesso/50 bg-sucesso/15 text-sucesso;
}
.jornada__dia--pulado {
    @apply border-dashed border-borda-forte text-texto-2;
}
.jornada__dia--hoje {
    @apply border-marca bg-marca/25 text-texto;
}
.jornada__dia--liberado {
    @apply border-borda-forte text-texto-2;
}
.jornada__dia--depois {
    @apply border-dashed border-borda text-texto-3;
}
/* #endregion */

/* #region Linha de status */
.jornada__status {
    @apply flex flex-wrap items-center gap-x-3 gap-y-2;
}
.jornada__nivel {
    @apply text-subtitulo text-texto;
}
.jornada__trilho {
    @apply h-2 w-32 overflow-hidden rounded-full bg-superficie-3 sm:w-48;
}
.jornada__barra {
    @apply h-full rounded-full bg-marca transition-[width] duration-500 motion-reduce:transition-none;
}
.jornada__xp {
    @apply text-legenda text-texto-3;
}
.jornada__sequencia {
    @apply flex items-center gap-1 text-legenda font-semibold text-destaque;
}
/* #endregion */
</style>
