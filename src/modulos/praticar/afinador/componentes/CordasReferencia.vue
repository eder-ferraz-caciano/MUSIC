<script setup lang="ts">
import { STRING_NUMBERS, type StringNumber } from '../../../../compartilhado/teoria'
import { usePedidoSom } from '../../../../compartilhado/pedido-som'
import { notaDaCorda } from '../../../../compartilhado/afinacao-mic'
import { audio } from '../../../../compartilhado/audio'

// Linha das 6 cordas (grave → aguda); destaca a corda mais próxima
defineProps<{ destaque: StringNumber | null }>()
const emit = defineEmits<{ ouviu: [corda: StringNumber] }>()

const cordas = [...STRING_NUMBERS].reverse()

const som = usePedidoSom()
// Toca a corda solta como referência
const ouvir = async (s: StringNumber) => {
    if (!(await som.ligar())) return
    audio.tocarNota(notaDaCorda(s))
    emit('ouviu', s)
}
</script>

<template>
    <ul class="cordas" aria-label="Cordas — toque para ouvir a referência">
        <li v-for="s in cordas" :key="s" class="cordas__item">
            <button
                type="button"
                class="cordas__botao"
                :class="{ 'cordas__botao--ativa': destaque === s }"
                :aria-label="`Ouvir corda ${s}, ${notaDaCorda(s)}`"
                @click="ouvir(s)"
            >
                {{ notaDaCorda(s).replace(/\d/, '') }}
                <span class="cordas__oitava">{{ notaDaCorda(s).replace(/\D/g, '') }}</span>
            </button>
        </li>
    </ul>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Cordas de referência */
.cordas {
    @apply grid w-full max-w-md grid-cols-6 gap-2;
}
.cordas__item {
    @apply contents;
}
/* Botão quadrado com a nota da corda */
.cordas__botao {
    @apply transicao flex aspect-square cursor-pointer items-baseline justify-center rounded-controle border border-borda bg-superficie-2 pt-3 text-titulo text-texto-2 hover:border-borda-forte hover:text-texto;
}
/* Corda mais próxima do som captado */
.cordas__botao--ativa {
    @apply border-marca bg-marca/15 text-texto shadow-marca;
}
.cordas__oitava {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
