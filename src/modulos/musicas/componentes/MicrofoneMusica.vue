<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { Mic, MicOff } from 'lucide-vue-next'
import { chordById } from '../../dicionario/dados/acordes'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import { registrarMusicaTocada } from '../../../compartilhado/jornada/jornada.estado'
import { useReconhecimentoAcorde } from '../../praticar/reconhecer/useReconhecimentoAcorde'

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
    }
}

watch(resultado, (r) => {
    const atual = props.player.atual.value
    if (!ligado.value || !r?.estavel || !atual || !props.player.tocando.value) return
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

const MENSAGEM: Partial<Record<typeof estado.value, string>> = {
    pedindo: 'Aguardando permissão do microfone…',
    negado: 'Microfone bloqueado: libere nas permissões do navegador.',
    'sem-suporte': 'Este navegador não oferece microfone.',
    'sem-microfone': 'Nenhum microfone encontrado.',
}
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
            {{
                MENSAGEM[estado] ??
                (ligado ? `Ouvindo… ${resultado?.melhor ? `parece ${resultado.melhor}` : 'toque o acorde'}` : '')
            }}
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
    @apply transicao inline-flex items-center gap-2 rounded-full border border-borda px-3 py-1.5 text-legenda text-texto-2 hover:text-texto aria-pressed:border-destaque aria-pressed:text-destaque;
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
