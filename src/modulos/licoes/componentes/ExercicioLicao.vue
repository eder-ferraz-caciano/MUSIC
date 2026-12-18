<script setup lang="ts">
// #region Exercício de 5 perguntas no fim da lição, com resultado "4 de 5"
import { computed, ref } from 'vue'
import { useEstatisticasTreino } from '../../../compartilhado/treino/estatisticas.estado'
import {
    TOTAL_EXERCICIO,
    aprovado,
    gerarExercicio,
    registroDe,
    type TipoExercicio,
} from '../../../compartilhado/treino/exercicio'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'
import ExercicioNota from './ExercicioNota.vue'
import ExercicioOuvido from './ExercicioOuvido.vue'

const props = defineProps<{ tipo: TipoExercicio; titulo: string }>()
const emit = defineEmits<{ terminar: [acertos: number] }>()

const estatisticas = useEstatisticasTreino()
const perguntas = ref(gerarExercicio(props.tipo, Math.random))
const indice = ref(0)
const acertos = ref(0)
const respondida = ref(false)
const iniciado = ref(false)
const fim = computed(() => indice.value >= TOTAL_EXERCICIO)
const atual = computed(() => perguntas.value[indice.value])

/** Conta e registra a resposta (estatísticas, meta e revisão espaçada). */
function responder(acerto: boolean) {
    respondida.value = true
    if (acerto) acertos.value++
    const { modo, item } = registroDe(atual.value!)
    estatisticas.registrar(modo, acerto, 0, item)
}

function avancar() {
    indice.value++
    respondida.value = false
    if (fim.value) emit('terminar', acertos.value)
}

function recomecar() {
    perguntas.value = gerarExercicio(props.tipo, Math.random)
    indice.value = 0
    acertos.value = 0
    respondida.value = false
}
// #endregion
</script>

<template>
    <Cartao :titulo="`Exercício: ${titulo}`" subtitulo="5 perguntas rápidas para fixar a lição.">
        <div class="exercicio">
            <Botao v-if="!iniciado" variante="primario" @click="iniciado = true">Começar exercício</Botao>
            <template v-else-if="!fim && atual">
                <p class="exercicio__progresso">Pergunta {{ indice + 1 }} de {{ TOTAL_EXERCICIO }}</p>
                <ExercicioNota
                    v-if="atual.tipo === 'nota'"
                    :key="indice"
                    :pergunta="atual.pergunta"
                    @responder="responder"
                />
                <ExercicioOuvido v-else :key="indice" :pergunta="atual.pergunta" @responder="responder" />
                <Botao v-if="respondida" variante="primario" @click="avancar">
                    {{ indice + 1 < TOTAL_EXERCICIO ? 'Próxima' : 'Ver resultado' }}
                </Botao>
            </template>
            <div v-else class="exercicio__resultado" role="status">
                <p class="exercicio__nota">{{ acertos }} de {{ TOTAL_EXERCICIO }}</p>
                <p class="exercicio__texto">
                    {{
                        aprovado(acertos)
                            ? 'Mandou bem! Você está pronto para concluir.'
                            : 'Vale revisar a lição e tentar de novo.'
                    }}
                </p>
                <Botao @click="recomecar">Refazer exercício</Botao>
            </div>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Corpo do exercício e resultado */
.exercicio {
    @apply flex flex-col items-start gap-4;
}
.exercicio__progresso {
    @apply text-legenda text-texto-3;
}
.exercicio__resultado {
    @apply flex flex-col items-start gap-2;
}
.exercicio__nota {
    @apply text-titulo text-texto tabular-nums;
}
.exercicio__texto {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
