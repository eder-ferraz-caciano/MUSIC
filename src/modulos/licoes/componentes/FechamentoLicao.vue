<script setup lang="ts">
// #region Fim da lição: exercício + conclusão (recomendada após ≥ 3/5, sem bloquear)
import { ref } from 'vue'
import { aprovado, type TipoExercicio } from '../../../compartilhado/treino/exercicio'
import BotaoConcluirModulo from './BotaoConcluirModulo.vue'
import ExercicioLicao from './ExercicioLicao.vue'

defineProps<{ exercicio: TipoExercicio; tituloExercicio: string; rotulo?: string; feita?: boolean }>()
defineEmits<{ concluir: [] }>()

const resultado = ref<number | null>(null)
// #endregion
</script>

<template>
    <ExercicioLicao :tipo="exercicio" :titulo="tituloExercicio" @terminar="resultado = $event" />
    <BotaoConcluirModulo
        :rotulo="rotulo"
        :feita="feita"
        :recomendado="resultado !== null && aprovado(resultado)"
        @concluir="$emit('concluir')"
    />
</template>
