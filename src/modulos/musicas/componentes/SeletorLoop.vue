<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ajustarTrecho, trechoDaSecao } from '../musicas.player'
import type { UsoPlayerMusica } from '../usePlayerMusica'

// #region Loop por seção ou por compassos (1-based na tela)
const props = defineProps<{ player: UsoPlayerMusica }>()
const total = computed(() => props.player.plano.length)

/** '' = sem loop; 's0', 's1'… = seção; 'c' = compassos. */
const modo = ref('')
const inicio = ref(1)
const fim = ref(1)

function aplicar() {
    const p = props.player
    if (modo.value === '') return p.definirLoop(null)
    if (modo.value === 'c') {
        const [a, b] = ajustarTrecho(inicio.value, fim.value, total.value)
        // Mostra nos campos o trecho realmente usado (ex.: fim antes do início)
        if (inicio.value !== a || fim.value !== b) [inicio.value, fim.value] = [a, b]
        return p.definirLoop({ inicio: a - 1, fim: b - 1 })
    }
    const trecho = trechoDaSecao(p.plano, Number(modo.value.slice(1)))
    p.definirLoop(trecho)
    if (trecho) [inicio.value, fim.value] = [trecho.inicio + 1, trecho.fim + 1]
}
watch([modo, inicio, fim], aplicar)
// #endregion
</script>

<template>
    <label class="seletor-loop">
        <span class="seletor-loop__rotulo">Loop</span>
        <select v-model="modo" class="seletor-loop__campo">
            <option value="">Desligado</option>
            <option v-for="(s, i) in player.musica.secoes" :key="s.nome" :value="`s${i}`">{{ s.nome }}</option>
            <option value="c">Compassos…</option>
        </select>
    </label>
    <!-- lazy: o número só vale ao sair do campo ou no Enter, para dar tempo de digitar dois dígitos -->
    <span v-if="modo === 'c'" class="seletor-loop__trecho">
        <input
            v-model.lazy.number="inicio"
            class="seletor-loop__numero"
            type="number"
            min="1"
            :max="total"
            aria-label="Compasso inicial"
        />
        <span class="seletor-loop__rotulo">a</span>
        <input
            v-model.lazy.number="fim"
            class="seletor-loop__numero"
            type="number"
            min="1"
            :max="total"
            aria-label="Compasso final"
        />
    </span>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Campos compactos do loop */
.seletor-loop {
    @apply flex items-center gap-2;
}
/* Início e fim juntos: no celular descem para a linha de baixo em par */
.seletor-loop__trecho {
    @apply inline-flex items-center gap-2;
}
.seletor-loop__rotulo {
    @apply text-legenda text-texto-3;
}
.seletor-loop__campo {
    @apply h-10 rounded-controle border border-borda bg-superficie-2 px-2 text-legenda text-texto;
}
.seletor-loop__numero {
    @apply h-10 w-16 rounded-controle border border-borda bg-superficie-2 px-2 text-legenda text-texto tabular-nums;
}
/* #endregion */
</style>
