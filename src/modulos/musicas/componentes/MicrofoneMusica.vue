<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { erroDoMicrofone } from '../../../compartilhado/microfone'
import { Mic, MicOff } from 'lucide-vue-next'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../../dicionario/dados/acordes'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import { registrarMusicaTocada } from '../../../compartilhado/jornada/jornada.estado'
import { useReconhecimentoAcorde } from '../../praticar/reconhecer/useReconhecimentoAcorde'

const { rotulo } = usePreferencias()

// #region Modo música (beta): o compasso só avança quando o microfone reconhece o acorde
const props = defineProps<{ player: UsoPlayerMusica; musicaId: string }>()
const ligado = defineModel<boolean>('ligado', { default: false })
const { estado, resultado, iniciar, parar, verificarAlvo } = useReconhecimentoAcorde()

// Intervalo mínimo entre avanços: permite o mesmo acorde em compassos seguidos sem pular dois
const INTERVALO_MIN_MS = 700
let ultimoAvanco = 0

async function alternar() {
    if (ligado.value) {
        parar()
        ligado.value = false
    } else {
        await iniciar()
        ligado.value = estado.value === 'ouvindo'
        // Já começa a música: o aluno está com o instrumento na mão
        await nextTick()
        if (ligado.value && !props.player.tocando.value) void props.player.tocar()
    }
}

watch(resultado, (r) => {
    const atual = props.player.atual.value
    if (!ligado.value || !r?.estavel || !atual || !props.player.tocando.value) return
    // Na contagem de entrada ainda não vale
    if (props.player.contagem.value > 0) return
    const nome = chordById[atual.acorde]?.name
    if (!nome || !verificarAlvo(nome)?.acertou) return
    if (performance.now() - ultimoAvanco < INTERVALO_MIN_MS) return
    ultimoAvanco = performance.now()
    // Último compasso acertado: conta só se todos foram acertados em ordem, desde o início
    if (!props.player.avancarCompasso()) {
        const inteira = props.player.tocadaInteira()
        props.player.pausar()
        if (inteira) registrarMusicaTocada(props.musicaId)
    }
})

onBeforeUnmount(parar)

const mensagem = computed(() => {
    const erro = erroDoMicrofone(estado.value)
    if (erro) return `${erro.titulo}. ${erro.texto}`
    if (estado.value === 'pedindo') return 'Aguardando permissão do microfone…'
    if (!ligado.value) return ''
    // Pausada, a música não anda mesmo com o acorde certo
    if (!props.player.tocando.value && !props.player.preparando.value) return 'Aperte Tocar para a música avançar.'
    return `Ouvindo… ${resultado.value?.melhor ? `parece ${rotulo(resultado.value.melhor)}` : 'toque o acorde'}`
})
// #endregion
</script>

<template>
    <div class="microfone-musica">
        <button type="button" class="microfone-musica__botao" :aria-pressed="ligado" @click="alternar">
            <MicOff v-if="ligado" />
            <Mic v-else />
            {{ ligado ? 'Desligar microfone' : 'Avançar quando eu tocar certo' }}
        </button>
        <span class="microfone-musica__selo">Beta</span>
        <p class="microfone-musica__estado" role="status" aria-live="polite">
            {{ mensagem }}
        </p>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Barra do modo microfone */
.microfone-musica {
    @apply flex flex-wrap items-center gap-2;
}
.microfone-musica__botao {
    @apply transicao alvo-toque gap-2 rounded-full border border-borda px-3 text-legenda text-texto-2 hover:text-texto aria-pressed:border-destaque aria-pressed:text-destaque;
}
.microfone-musica__botao :deep(svg) {
    @apply h-4 w-4;
}
.microfone-musica__selo {
    @apply rounded-full bg-destaque px-2 py-0.5 text-sobretitulo text-fundo uppercase;
}
.microfone-musica__estado {
    @apply w-full text-legenda text-texto-3;
}
/* #endregion */
</style>
