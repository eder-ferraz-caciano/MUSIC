<script setup lang="ts">
import { ArrowRight, Play, RotateCcw } from 'lucide-vue-next'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import Botao from '../../../componentes/Botao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import { chaveTroca, trocasPorMinuto } from '../../../compartilhado/jornada/jornada'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import {
    MIN_TROCAS_PARA_CONCLUIR,
    rodadaValeRecorde,
    passoTrocaConcluivel,
    toqueConta,
    trocaConcluivel,
} from '../trilha.regras'
import { chordById } from '../../dicionario/dados/acordes'
import { valeRecorde } from '../troca-microfone'
import { contar } from '../../../compartilhado/texto'
import { useEvolucao } from '../../evolucao/evolucao.estado'
import { useTrocaPeloMicrofone } from '../useTrocaPeloMicrofone'
import { trazerParaVista } from '../../../compartilhado/rolagem'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import MicrofoneTroca from './MicrofoneTroca.vue'

// #region Treino cronometrado: quantas trocas em 60 s
const props = defineProps<{ de: string; para: string }>()
const emit = defineEmits<{ concluir: [] }>()
const jornada = useJornada()
// Nomes na notação do aluno; os ids seguem em letras (recordes e microfone)
const { rotulo } = usePreferencias()
const nomeDe = computed(() => rotulo(props.de))
const nomePara = computed(() => rotulo(props.para))
const evolucao = useEvolucao()

const DURACAO = 60
type Fase = 'pronto' | 'contagem' | 'valendo' | 'fim'
const fase = ref<Fase>('pronto')
const contagem = ref(3)
const restante = ref(DURACAO)
const trocas = ref(0)
const recorde = ref(false)
const toquesRapidos = ref(0)
let relogio: ReturnType<typeof setInterval> | undefined

const melhor = computed(() => jornada.dados.recordesTroca[chaveTroca(props.de, props.para)] ?? 0)

const parar = () => clearInterval(relogio)

// Contagem 3-2-1 e depois 60 s valendo
function comecar() {
    parar()
    trocas.value = 0
    toquesRapidos.value = 0
    ultimaTroca = null
    microfone.zerar()
    contagem.value = 3
    restante.value = DURACAO
    fase.value = 'contagem'
    relogio = setInterval(() => {
        if (fase.value === 'contagem') {
            if (--contagem.value === 0) fase.value = 'valendo'
        } else if (--restante.value <= 0) terminar()
    }, 1000)
}

function terminar() {
    parar()
    fase.value = 'fim'
    const porMinuto = trocasPorMinuto(trocas.value, DURACAO)
    // Ritmo implausível ou clique em série não vira recorde (nem conquista)
    const regraBotao = rodadaValeRecorde(porMinuto, toquesRapidos.value)
    // Rodada válida entra no histórico de evolução (mesmo sem recorde)
    if (porMinuto > 0 && valeRecorde(porMinuto, microfone.ligado.value, regraBotao))
        evolucao.medir('troca', chaveTroca(props.de, props.para), porMinuto)
    recorde.value =
        valeRecorde(porMinuto, microfone.ligado.value, regraBotao) &&
        jornada.registrarTroca(props.de, props.para, porMinuto)
}

// Uma troca real leva tempo: ignora toques rápidos demais (ver trilha.regras)
let ultimaTroca: number | null = null
const avisoRapido = ref(false)
let timerAviso: ReturnType<typeof setTimeout> | undefined
const troquei = () => {
    const agora = performance.now()
    if (fase.value !== 'valendo') return
    if (!toqueConta(agora, ultimaTroca)) {
        toquesRapidos.value++
        // Explica na hora por que o toque não contou
        avisoRapido.value = true
        clearTimeout(timerAviso)
        timerAviso = setTimeout(() => (avisoRapido.value = false), 1500)
        return
    }
    ultimaTroca = agora
    trocas.value++
}
// Com o microfone ligado, cada troca real é contada sozinha (One Minute Changes)
const microfone = useTrocaPeloMicrofone(
    () => props.de,
    () => props.para,
    () => fase.value === 'valendo' && trocas.value++,
)

// Clique em série não conclui o passo (nem dá XP); é preciso refazer com trocas reais
const podeConcluir = computed(() => passoTrocaConcluivel(trocas.value, toquesRapidos.value))
const naoValeu = computed(() => !rodadaValeRecorde(trocasPorMinuto(trocas.value, DURACAO), toquesRapidos.value))

// O botão em foco some a cada fase: o foco segue para "Troquei!" ou para o placar
const raiz = useTemplateRef('raiz')
const placar = useTemplateRef('placar')
const par = useTemplateRef('par')
const botaoTroca = useTemplateRef('botaoTroca')
watch(fase, async (f) => {
    const aqui = !!raiz.value?.contains(document.activeElement)
    await nextTick()
    // "Troquei!" inteiro na tela já na contagem, fora do menu do celular
    if (f === 'contagem' && par.value) trazerParaVista(par.value, botaoTroca.value ?? placar.value ?? par.value)
    if (!aqui) return
    const alvo = (f === 'valendo' && botaoTroca.value) || placar.value
    alvo?.focus({ preventScroll: true })
})

// Barra de espaço conta troca enquanto vale
function tecla(e: KeyboardEvent) {
    if (e.code !== 'Space' || fase.value !== 'valendo') return
    e.preventDefault()
    // Tecla segurada não conta
    if (!e.repeat) troquei()
}
onMounted(() => window.addEventListener('keydown', tecla))
onBeforeUnmount(() => {
    parar()
    window.removeEventListener('keydown', tecla)
})
// #endregion
</script>

<template>
    <div ref="raiz" class="passo-troca">
        <!-- #region Os dois acordes lado a lado -->
        <div class="passo-troca__acordes">
            <div v-if="chordById[de]" class="passo-troca__mini">
                <DiagramaAcorde :chord="chordById[de]!" size="sm" />
            </div>
            <ArrowRight class="passo-troca__seta" aria-hidden="true" />
            <div v-if="chordById[para]" class="passo-troca__mini">
                <DiagramaAcorde :chord="chordById[para]!" size="sm" />
            </div>
        </div>
        <!-- #endregion -->

        <!-- #region Placar e ação -->
        <p v-if="fase === 'contagem' || fase === 'valendo'" ref="par" class="passo-troca__par" aria-hidden="true">
            {{ nomeDe }} → {{ nomePara }}
        </p>
        <p ref="placar" class="passo-troca__placar" tabindex="-1" aria-live="polite">
            <template v-if="fase === 'pronto'">{{
                melhor > 0
                    ? `Recorde ${nomeDe}→${nomePara}: ${melhor} trocas/min`
                    : `Primeira medição de ${nomeDe}→${nomePara}`
            }}</template>
            <template v-else-if="fase === 'contagem'">Prepare-se… {{ contagem }}</template>
            <template v-else-if="fase === 'valendo'"
                >{{ contar(trocas, 'troca', 'trocas') }} · <span aria-hidden="true">{{ restante }} s</span></template
            >
            <template v-else>
                {{ contar(trocas, 'troca', 'trocas') }} de {{ nomeDe }} para {{ nomePara }} em 1 minuto.
                {{
                    naoValeu
                        ? 'Esta rodada não conta.'
                        : recorde && trocaConcluivel(trocas)
                          ? 'Novo recorde!'
                          : melhor > 0
                            ? `Recorde: ${melhor}/min.`
                            : ''
                }}
            </template>
        </p>

        <MicrofoneTroca :microfone="microfone" :de="nomeDe" :para="nomePara" parte="status" />
        <button
            v-if="(fase === 'valendo' || fase === 'contagem') && !microfone.ligado.value"
            ref="botaoTroca"
            type="button"
            class="passo-troca__botao"
            :disabled="fase !== 'valendo'"
            aria-label="Troquei! (ou barra de espaço)"
            @click="troquei"
        >
            Troquei!
        </button>
        <p v-if="avisoRapido && fase === 'valendo'" class="passo-troca__rapido" role="status">
            Rápido demais: esse não contou. Monte o acorde inteiro antes de tocar.
        </p>
        <div v-else-if="fase === 'pronto' || fase === 'fim'" class="passo-troca__acoes">
            <Botao :variante="fase === 'fim' ? 'secundario' : 'primario'" @click="comecar">
                <component :is="fase === 'fim' ? RotateCcw : Play" aria-hidden="true" />
                {{ fase === 'fim' ? 'De novo' : 'Começar (60 s)' }}
            </Botao>
            <Botao v-if="fase === 'fim'" variante="primario" :disabled="!podeConcluir" @click="emit('concluir')">
                Continuar
            </Botao>
        </div>
        <p v-if="fase === 'fim' && naoValeu" class="passo-troca__dica">
            Toques rápidos demais: este resultado não vale. Toque uma vez a cada troca completa, devagar e limpo.
        </p>
        <!-- Uma mensagem só: rodada anulada já explica por que não dá para concluir -->
        <p v-else-if="fase === 'fim' && !trocaConcluivel(trocas)" class="passo-troca__dica">
            Faça pelo menos {{ MIN_TROCAS_PARA_CONCLUIR }} trocas para concluir este passo.
        </p>
        <MicrofoneTroca :microfone="microfone" :de="nomeDe" :para="nomePara" parte="botao" />
        <p class="passo-troca__dica">
            {{
                microfone.ligado.value
                    ? 'Toque os dois acordes alternando: cada troca limpa é contada sozinha.'
                    : 'Toque o botão (ou a barra de espaço) a cada troca completa.'
            }}
        </p>
        <!-- #endregion -->
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Aviso de toque rápido demais */
.passo-troca__rapido {
    @apply text-corpo font-semibold text-destaque;
}
/* #endregion */

/* #region Acordes, placar e botão grande */
.passo-troca {
    @apply flex flex-col items-center gap-4 text-center;
}
.passo-troca__acordes {
    @apply flex w-full items-center justify-center gap-2 sm:gap-3;
}
.passo-troca__mini {
    @apply w-36 min-w-0;
}
/* Os dois diagramas encolhem juntos para caber no cartão do celular */
.passo-troca__mini :deep(.diagrama-acorde) {
    @apply w-full;
}
/* Lembrete do par: em tela baixa, os diagramas ficam acima do que cabe */
.passo-troca__par {
    @apply text-corpo font-extrabold text-destaque;
}

.passo-troca__seta {
    @apply h-6 w-6 shrink-0 text-texto-3;
}
.passo-troca__placar {
    @apply min-h-7 text-titulo text-texto;
}
.passo-troca__botao {
    @apply transicao h-24 w-full max-w-xs cursor-pointer rounded-cartao bg-marca-escura text-display text-white shadow-marca select-none hover:bg-marca active:scale-[0.98] disabled:opacity-50 motion-reduce:active:scale-100;
}
.passo-troca__acoes {
    @apply flex flex-wrap justify-center gap-3;
}
.passo-troca__dica {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
