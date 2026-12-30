<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { erroDoMicrofone } from '../../../compartilhado/microfone'
import { Mic, MicOff } from 'lucide-vue-next'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../../dicionario/dados/acordes'
import type { UsoPlayerMusica } from '../usePlayerMusica'
import { esperaDoCompasso } from '../musicas.sincronia'
import { useReconhecimentoAcorde } from '../../praticar/reconhecer/useReconhecimentoAcorde'

const { rotulo } = usePreferencias()

// #region Modo música (beta): o compasso só avança quando o microfone reconhece o acorde
const props = defineProps<{ player: UsoPlayerMusica }>()
const ligado = defineModel<boolean>('ligado', { default: false })
const { estado, resultado, iniciar, parar, verificarAlvo } = useReconhecimentoAcorde()

/** O acorde do compasso da vez já foi ouvido: falta só o tempo dele passar. */
const ouvido = ref(false)
let acordeAnterior = ''
let relogio: ReturnType<typeof setTimeout> | undefined
const esquecer = () => {
    clearTimeout(relogio)
    ouvido.value = false
}

const botao = useTemplateRef('botao')

// Ligar e desligar muda a barra de lugar: o foco acompanha
watch(ligado, () => botao.value?.focus({ preventScroll: true }), { flush: 'post' })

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
    if (ouvido.value || !ligado.value || !r?.estavel || !atual || !props.player.tocando.value) return
    // Na contagem de entrada ainda não vale
    if (props.player.contagem.value > 0) return
    const nome = chordById[atual.acorde]?.name
    if (!nome || !verificarAlvo(nome)?.acertou) return
    ouvido.value = true
    const { musica, bpm } = props.player
    relogio = setTimeout(avancar, esperaDoCompasso(musica.compasso, bpm.value, atual.acorde === acordeAnterior))
})

function avancar() {
    acordeAnterior = props.player.atual.value?.acorde ?? ''
    esquecer()
    // Último compasso acertado: conta só se todos foram acertados em ordem, desde o início
    if (props.player.avancarCompasso()) return
    const inteira = props.player.tocadaInteira()
    props.player.pausar()
    props.player.encerrar(inteira)
}

// Outro compasso, pausa ou microfone desligado: o que foi ouvido não vale mais
watch([props.player.indice, props.player.tocando, ligado], esquecer, { flush: 'sync' })
watch(props.player.tocando, () => (acordeAnterior = ''))
onBeforeUnmount(esquecer)
onBeforeUnmount(parar)

const mensagem = computed(() => {
    const erro = erroDoMicrofone(estado.value)
    if (erro) return `${erro.titulo}. ${erro.texto}`
    if (estado.value === 'pedindo') return 'Aguardando permissão do microfone…'
    // No fim, o cartão da música diz o que aconteceu
    if (!ligado.value || props.player.terminou.value) return ''
    // Pausada, a música não anda mesmo com o acorde certo
    if (!props.player.tocando.value && !props.player.preparando.value) return 'Aperte Tocar para a música avançar.'
    if (ouvido.value) return `Certo! ${rotulo(chordById[props.player.atual.value?.acorde ?? '']?.name ?? '')}`
    return `Ouvindo… ${resultado.value?.melhor ? `parece ${rotulo(resultado.value.melhor)}` : 'toque o acorde'}`
})
// #endregion
</script>

<template>
    <div class="microfone-musica-lugar">
        <Teleport to="#palco-microfone" :disabled="!ligado" defer>
            <div class="microfone-musica" :class="{ 'microfone-musica--ligado': ligado }">
                <button
                    ref="botao"
                    type="button"
                    class="microfone-musica__botao"
                    :aria-pressed="ligado"
                    @click="alternar"
                >
                    <MicOff v-if="ligado" />
                    <Mic v-else />
                    {{ ligado ? 'Desligar microfone' : 'Avançar quando eu tocar certo' }}
                </button>
                <span v-if="!ligado" class="microfone-musica__selo">Beta</span>
                <p class="microfone-musica__estado" role="status" aria-live="polite">
                    {{ mensagem }}
                </p>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Barra do modo microfone */
.microfone-musica {
    @apply flex flex-wrap items-center gap-2;
}
.microfone-musica-lugar {
    @apply empty:hidden;
}
.microfone-musica--ligado {
    @apply min-h-11 flex-nowrap gap-3;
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
.microfone-musica--ligado .microfone-musica__estado {
    @apply w-auto min-w-0 flex-1 font-semibold text-texto;
}
/* #endregion */
</style>
