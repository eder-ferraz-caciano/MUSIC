<script setup lang="ts">
import { computed } from 'vue'
import { opcoesExperiencia, OPCOES_INSTRUMENTO, type RespostasDiagnostico } from '../diagnostico'

// #region Duas perguntas do diagnóstico, em pílulas de rádio
const respostas = defineModel<RespostasDiagnostico>({ required: true })
const grupos = computed(
    () =>
        [
            { chave: 'instrumento', pergunta: 'O que você quer aprender?', opcoes: OPCOES_INSTRUMENTO },
            {
                chave: 'experiencia',
                pergunta: 'Até onde você já chegou?',
                opcoes: opcoesExperiencia(respostas.value.instrumento),
            },
        ] as const,
)
// #endregion
</script>

<template>
    <fieldset v-for="g in grupos" :key="g.chave" class="diagnostico">
        <legend class="diagnostico__pergunta">{{ g.pergunta }}</legend>
        <label v-for="o in g.opcoes" :key="o.valor" class="diagnostico__opcao">
            <input
                v-model="respostas[g.chave]"
                type="radio"
                :name="g.chave"
                :value="o.valor"
                :aria-label="o.rotulo"
                class="diagnostico__radio"
            />
            {{ o.rotulo }}
        </label>
    </fieldset>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Pergunta e opções em pílulas sobre o papel */
.diagnostico {
    @apply flex min-w-0 flex-wrap gap-2;
}
.diagnostico__pergunta {
    @apply mb-2 font-serifa text-lg text-tinta italic;
}
.diagnostico__opcao {
    @apply alvo-toque cursor-pointer rounded-full border border-tinta/25 px-4 text-sm font-semibold text-tinta/80 has-checked:border-marca-escura has-checked:bg-marca has-checked:text-tinta has-focus-visible:ring-2 has-focus-visible:ring-marca-escura;
}
.diagnostico__radio {
    @apply sr-only;
}
/* #endregion */
</style>
