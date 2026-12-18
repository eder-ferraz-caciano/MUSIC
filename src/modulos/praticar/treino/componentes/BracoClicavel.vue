<script setup lang="ts">
// #region Braço clicável (casas 0–12) para o quiz de notas
import { computed } from 'vue'
import { STRING_NUMBERS, noteNameAt, type StringNumber } from '../../../../compartilhado/teoria'
import { CASA_MAXIMA } from '../../../../compartilhado/treino/perguntas'
import { estiloMatiz } from '../../../../compartilhado/tema/matizes'

/** Marca de feedback numa casa. */
export interface MarcaCasa {
    corda: StringNumber
    casa: number
    tipo: 'certo' | 'errado' | 'revelado'
}

const props = defineProps<{ marcas: readonly MarcaCasa[]; destaque?: StringNumber; bloqueado?: boolean }>()
const emit = defineEmits<{ escolher: [corda: StringNumber, casa: number] }>()

const casas = Array.from({ length: CASA_MAXIMA + 1 }, (_, i) => i)
const erro = estiloMatiz('rose')

const marcaEm = (s: StringNumber, f: number) => props.marcas.find((m) => m.corda === s && m.casa === f)
const classeCasa = (s: StringNumber, f: number) => {
    const m = marcaEm(s, f)
    return m ? `braco-quiz__casa--${m.tipo}` : undefined
}
const rotuloAria = (s: StringNumber, f: number) => `Corda ${s}, ${f === 0 ? 'solta' : `casa ${f}`}`
const cordas = computed(() => STRING_NUMBERS)
// #endregion
</script>

<template>
    <div class="braco-quiz" :style="erro">
        <div class="braco-quiz__grade">
            <!-- #region Linhas das cordas -->
            <template v-for="s in cordas" :key="s">
                <span class="braco-quiz__corda" :class="{ 'braco-quiz__corda--alvo': destaque === s }">{{ s }}ª</span>
                <button
                    v-for="f in casas"
                    :key="f"
                    type="button"
                    class="braco-quiz__casa"
                    :class="[classeCasa(s, f), { 'braco-quiz__casa--solta': f === 0 }]"
                    :aria-label="rotuloAria(s, f)"
                    :disabled="bloqueado"
                    @click="emit('escolher', s, f)"
                >
                    <span v-if="marcaEm(s, f)" class="braco-quiz__nota">{{ noteNameAt(s, f) }}</span>
                </button>
            </template>
            <!-- #endregion -->
            <!-- #region Números das casas -->
            <span class="braco-quiz__corda" />
            <span v-for="f in casas" :key="`n${f}`" class="braco-quiz__numero">{{ f }}</span>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Contêiner rolável no celular */
.braco-quiz {
    @apply overflow-x-auto rounded-cartao border border-borda bg-superficie-1 p-3;
}
.braco-quiz__grade {
    @apply grid min-w-[640px] items-center gap-y-1;
    grid-template-columns: 2rem 2.5rem repeat(12, minmax(0, 1fr));
}
/* #endregion */

/* #region Rótulos de corda e casa */
.braco-quiz__corda {
    @apply text-legenda text-texto-3;
}
.braco-quiz__corda--alvo {
    @apply font-bold text-marca-clara;
}
.braco-quiz__numero {
    @apply text-center text-legenda text-texto-3 tabular-nums;
}
/* #endregion */

/* #region Casas: linha da corda + trastes; estados de feedback */
.braco-quiz__casa {
    @apply relative flex h-9 items-center justify-center border-r-2 border-borda-forte bg-[linear-gradient(transparent_47%,var(--color-texto-3)_47%,var(--color-texto-3)_53%,transparent_53%)] transition-colors hover:bg-superficie-3 disabled:cursor-default;
}
.braco-quiz__casa--solta {
    @apply border-r-4 border-texto-2;
}
.braco-quiz__nota {
    @apply flex size-7 items-center justify-center rounded-full text-legenda font-bold text-fundo;
}
.braco-quiz__casa--certo .braco-quiz__nota {
    @apply bg-sucesso;
}
.braco-quiz__casa--revelado .braco-quiz__nota {
    @apply bg-sucesso ring-2 ring-texto;
}
.braco-quiz__casa--errado .braco-quiz__nota {
    background-color: var(--matiz-400);
}
/* #endregion */
</style>
