<script setup lang="ts">
// #region Preferências: instrumento, mão (canhoto) e notação dos nomes de nota
import { computed } from 'vue'
import type { IdCurso } from '../compartilhado/aprendizados/aprendizados'
import { usePreferencias, type InstrumentoAluno, type Notacao } from '../compartilhado/preferencias.estado'
import { navegarGrupoRadio } from '../compartilhado/navegacao-setas'

const preferencias = usePreferencias()
const NOTACOES: readonly { valor: Notacao; rotulo: string }[] = [
    { valor: 'letras', rotulo: 'C D E' },
    { valor: 'solfejo', rotulo: 'Dó Ré Mi' },
]
const estudo = computed(() => preferencias.curso ?? preferencias.instrumento)
const ESTUDOS: readonly { valor: InstrumentoAluno | IdCurso; rotulo: string }[] = [
    { valor: 'violao', rotulo: 'Violão' },
    { valor: 'guitarra', rotulo: 'Guitarra' },
    { valor: 'teclado', rotulo: 'Teclado' },
    { valor: 'vozes', rotulo: 'Voz' },
]
// #endregion
</script>

<template>
    <div class="opcoes-preferencias">
        <p class="opcoes-preferencias__titulo">Preferências</p>

        <!-- #region O que a pessoa estuda: muda o Início; violão e guitarra mudam também trilha e braço -->
        <div
            class="opcoes-preferencias__grupo"
            role="radiogroup"
            aria-label="O que você estuda"
            @keydown="navegarGrupoRadio"
        >
            <button
                v-for="i in ESTUDOS"
                :key="i.valor"
                type="button"
                role="radio"
                class="opcoes-preferencias__notacao"
                :class="{ 'opcoes-preferencias__notacao--ativa': estudo === i.valor }"
                :aria-checked="estudo === i.valor"
                :tabindex="estudo === i.valor ? 0 : -1"
                @click="preferencias.definirEstudo(i.valor)"
            >
                {{ i.rotulo }}
            </button>
        </div>
        <!-- #endregion -->

        <!-- #region Canhoto -->
        <label class="opcoes-preferencias__linha">
            <span>Modo canhoto</span>
            <input
                v-model="preferencias.canhoto"
                type="checkbox"
                aria-label="Modo canhoto"
                class="opcoes-preferencias__caixa"
            />
        </label>
        <!-- #endregion -->

        <!-- #region Notação -->
        <div
            class="opcoes-preferencias__grupo"
            role="radiogroup"
            aria-label="Notação das notas"
            @keydown="navegarGrupoRadio"
        >
            <button
                v-for="n in NOTACOES"
                :key="n.valor"
                type="button"
                role="radio"
                class="opcoes-preferencias__notacao"
                :class="{ 'opcoes-preferencias__notacao--ativa': preferencias.notacao === n.valor }"
                :aria-checked="preferencias.notacao === n.valor"
                :tabindex="preferencias.notacao === n.valor ? 0 : -1"
                @click="preferencias.notacao = n.valor"
            >
                {{ n.rotulo }}
            </button>
        </div>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Seção de preferências no popover de ajustes */
.opcoes-preferencias {
    @apply mt-1 flex flex-col gap-1 border-t border-borda pt-2;
}
.opcoes-preferencias__titulo {
    @apply px-2 pt-1 pb-1.5 text-sobretitulo text-texto-3 uppercase;
}
.opcoes-preferencias__linha {
    @apply flex min-h-10 cursor-pointer items-center justify-between rounded-controle px-2.5 text-legenda font-semibold text-texto-2 hover:bg-superficie-3;
}
.opcoes-preferencias__caixa {
    @apply size-4 accent-marca;
}
/* #endregion */

/* #region Alternância de instrumento e notação */
.opcoes-preferencias__grupo {
    @apply grid grid-cols-2 gap-1 px-1;
}
.opcoes-preferencias__notacao {
    @apply transicao min-h-10 rounded-controle border border-borda text-legenda font-semibold text-texto-2 hover:bg-superficie-3;
}
.opcoes-preferencias__notacao--ativa,
.opcoes-preferencias__notacao--ativa:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
/* #endregion */
</style>
