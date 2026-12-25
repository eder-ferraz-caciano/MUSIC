<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import TreinoRitmo from '../../praticar/ritmo/TreinoRitmo.vue'
import { ritmoConcluivel } from '../trilha.regras'

// #region Passo de ritmo medido: o passo só fecha quando a precisão bate a meta
const props = defineProps<{ meta: number }>()
const emit = defineEmits<{ concluir: [] }>()
const melhor = ref<number | null>(null)
const aoMedir = (pct: number) => (melhor.value = Math.max(pct, melhor.value ?? 0))
const pode = computed(() => ritmoConcluivel(melhor.value, props.meta))
// #endregion
</script>

<template>
    <div class="passo-ritmo">
        <TreinoRitmo embutido @medido="aoMedir" />
        <p class="passo-ritmo__meta" aria-live="polite">
            {{
                melhor === null
                    ? `Meta: ${meta}% dos toques no tempo (mínimo de 8 toques).`
                    : pode
                      ? `Meta batida: ${melhor}% no tempo.`
                      : `Melhor até agora: ${melhor}%. Meta: ${meta}%. Respire e tente de novo.`
            }}
        </p>
        <Botao :variante="pode ? 'primario' : 'fantasma'" :disabled="!pode" @click="emit('concluir')">
            <Check aria-hidden="true" />
            Concluir passo
        </Botao>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Treino embutido, meta e botão */
.passo-ritmo {
    @apply flex flex-col items-start gap-3;
}
.passo-ritmo__meta {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
