<script setup lang="ts">
import { computed, ref } from 'vue'
import { Mic, MicOff, SkipForward, Volume2 } from 'lucide-vue-next'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { noteName, TOLERANCIA_VOZ } from '../../../../compartilhado/teoria'
import { useEstatisticasTreino } from '../../../../compartilhado/treino/estatisticas.estado'
import Botao from '../../../../componentes/Botao.vue'
import MedidorCents from '../../../../componentes/MedidorCents.vue'
import { useAlvoCantado } from '../useVoz'

// #region Uma nota por vez: ouvir, cantar e segurar até a barra encher
const props = defineProps<{ total: number; sortear: (anterior?: number) => number }>()
const feitas = defineModel<number>('feitas', { required: true })
const preferencias = usePreferencias()
const estatisticas = useEstatisticasTreino()
const alvo = ref(props.sortear())
const proxima = () => (alvo.value = props.sortear(alvo.value))
const acabou = computed(() => feitas.value >= props.total)
const { soando, darNota, mic, lida, progresso, ouvindo, erro, alternarMic } = useAlvoCantado(alvo, () => {
    if (acabou.value) return
    // `feitas` só muda depois que a tela de fora recebe: a conta da última é feita aqui
    const ultima = feitas.value + 1 >= props.total
    feitas.value++
    estatisticas.registrarNota()
    if (ultima) return mic.parar()
    proxima()
    void darNota(alvo.value)
})
const nome = computed(() => preferencias.rotulo(noteName(alvo.value)))

const instrucao = computed(() => {
    if (acabou.value) return `Você segurou ${props.total} notas afinadas!`
    if (soando.value) return 'Escute…'
    if (!ouvindo.value) return 'Ouça a nota e ligue o microfone.'
    if (!lida.value) return 'Agora cante.'
    const { cents } = lida.value
    if (Math.abs(cents) <= TOLERANCIA_VOZ) return 'Isso, segure!'
    const quanto = Math.abs(cents) > 100 ? 'bem ' : 'um pouco '
    return cents < 0 ? `Está ${quanto}abaixo: suba.` : `Está ${quanto}acima: desça.`
})
const recomecar = () => {
    feitas.value = 0
    proxima()
    void darNota(alvo.value)
    // A série só termina pelo microfone: a próxima já volta a ouvir
    void mic.iniciar()
}
// #endregion
</script>

<template>
    <div class="cantar">
        <p class="cantar__nota">{{ nome }}</p>
        <p class="cantar__instrucao" role="status">{{ instrucao }}</p>
        <MedidorCents :cents="acabou ? null : (lida?.cents ?? null)" :tolerancia="TOLERANCIA_VOZ" />
        <div
            class="cantar__trilho"
            role="progressbar"
            aria-label="Nota sustentada"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-valuenow="Math.round(progresso * 100)"
        >
            <div class="cantar__barra" :style="{ width: `${progresso * 100}%` }" />
        </div>
        <p class="cantar__detalhe">
            {{ feitas }} de {{ total }} notas
            <template v-if="lida && lida.oitavas !== 0"> · você canta em outra oitava, e isso vale </template>
        </p>
        <div class="cantar__acoes">
            <Botao v-if="acabou" variante="primario" @click="recomecar">Mais {{ total }} notas</Botao>
            <template v-else>
                <Botao variante="primario" @click="darNota(alvo)"><Volume2 aria-hidden="true" />Ouvir a nota</Botao>
                <Botao :ativo="ouvindo" @click="alternarMic">
                    <component :is="ouvindo ? MicOff : Mic" aria-hidden="true" />
                    {{ ouvindo ? 'Desligar microfone' : 'Ligar microfone' }}
                </Botao>
                <Botao variante="fantasma" @click="proxima"><SkipForward aria-hidden="true" />Outra nota</Botao>
            </template>
        </div>
        <p v-if="erro" class="cantar__detalhe" role="alert">
            {{ erro.titulo }}: {{ erro.texto }} Sem ele, ouça a nota, cante junto e compare de ouvido.
        </p>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Nota em destaque, medidor e barra da sustentação */
.cantar {
    @apply flex flex-col gap-3;
}
.cantar__nota {
    @apply font-display text-6xl font-black text-destaque;
}
.cantar__instrucao {
    @apply text-subtitulo text-texto;
}
.cantar__trilho {
    @apply h-3 w-full max-w-md overflow-hidden rounded-full bg-superficie-3;
}
.cantar__barra {
    @apply h-full rounded-full bg-sucesso;
}
.cantar__detalhe {
    @apply text-legenda text-texto-2;
}
.cantar__acoes {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
