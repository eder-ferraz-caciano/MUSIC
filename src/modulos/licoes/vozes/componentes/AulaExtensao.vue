<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Mic, MicOff } from 'lucide-vue-next'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { erroDoMicrofone } from '../../../../compartilhado/microfone'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { DADOS_NAIPE, FAIXA_PARA_SUGERIR, midiToNote, naipesProvaveis } from '../../../../compartilhado/teoria'
import { useAfinador } from '../../../../compartilhado/useAfinador'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import { criarSustentacao } from '../vozes.regras'
import SeletorNaipe from './SeletorNaipe.vue'

// #region Aula 3: a nota mais grave e a mais aguda, pela voz ou apontando no teclado
type Ponta = 'grave' | 'aguda'
/** Nota segurada por meio segundo conta; ruído rápido, não. */
const FIRME_MS = 500
const preferencias = usePreferencias()
const aprendizados = useAprendizados()
const salva = aprendizados.dados.voz.extensao
const grave = ref<number | null>(salva?.grave ?? null)
const aguda = ref<number | null>(salva?.aguda ?? null)
const ponta = ref<Ponta>('grave')
const nome = (midi: number | null) => (midi === null ? '—' : preferencias.rotulo(midiToNote(midi)))

const registrar = (midi: number) => {
    if (ponta.value === 'grave') grave.value = midi
    else aguda.value = midi
}
const invertida = computed(() => grave.value !== null && aguda.value !== null && grave.value >= aguda.value)
watch([grave, aguda], ([g, a]) => {
    if (g !== null && a !== null && g < a) aprendizados.definirExtensao({ grave: g, aguda: a })
})
const provaveis = computed(() =>
    grave.value === null || aguda.value === null
        ? []
        : naipesProvaveis({ grave: grave.value, aguda: aguda.value }).slice(0, 2),
)
const semSugestao = computed(() => {
    if (invertida.value) return 'As pontas estão trocadas ou iguais: meça uma delas de novo para ver a sugestão.'
    if (grave.value === null || aguda.value === null) return 'Meça as duas pontas para ver a sugestão.'
    return semitons.value < FAIXA_PARA_SUGERIR.minimo
        ? 'As pontas estão muito perto. Desça e suba um pouco mais para ver a sugestão.'
        : 'Extensão bem larga! Ela cobre mais de um naipe. Confira as pontas ou pergunte ao regente.'
})
const semitons = computed(() => (grave.value === null || aguda.value === null ? 0 : aguda.value - grave.value))
// #endregion

// #region Microfone: guarda a nota mais extrema que ficou firme desde que a ponta foi escolhida
const mic = useAfinador()
const firme = criarSustentacao(FIRME_MS)
let nota: number | null = null
let extrema: number | null = null
const escolherPonta = (p: Ponta) => {
    ponta.value = p
    extrema = nota = null
    firme.zerar()
}
watch(mic.nivel, () => {
    const midi = mic.leitura.value?.midi ?? null
    if (midi !== null && midi !== nota) {
        nota = midi
        firme.zerar()
    }
    if (firme.ler(midi !== null, performance.now()) < 1 || nota === null) return
    if (extrema !== null && (ponta.value === 'grave' ? nota >= extrema : nota <= extrema)) return
    extrema = nota
    registrar(nota)
})
const ouvindo = computed(() => mic.estado.value === 'ouvindo')
const erro = computed(() => erroDoMicrofone(mic.estado.value))
const alternarMic = () => {
    if (ouvindo.value) return mic.parar()
    escolherPonta(ponta.value)
    void mic.iniciar()
}
const marcas = computed<MarcasTeclado>(() => {
    const m: Record<number, MarcasTeclado[number]> = {}
    if (grave.value !== null) m[grave.value] = { tom: 'outra-mao' }
    if (aguda.value !== null) m[aguda.value] = { tom: 'nota' }
    return m
})
// #endregion
</script>

<template>
    <Cartao titulo="Até onde sua voz vai" subtitulo="Só conta a nota que sai sem esforço.">
        <RouterLink to="/licoes/vozes/aquecimento" class="extensao__link"
            >Aqueça antes: abrir o aquecimento →</RouterLink
        >
        <p class="extensao__texto">
            Escolha a ponta, ligue o microfone e cante em “ô”, nota por nota: descendo até a mais grave, depois subindo
            até a mais aguda. Sem microfone, ache a nota no teclado e toque nela.
        </p>
        <div class="extensao__pontas" role="group" aria-label="Qual ponta medir">
            <button
                v-for="p in ['grave', 'aguda'] as const"
                :key="p"
                type="button"
                class="extensao__ponta"
                :aria-pressed="ponta === p"
                @click="escolherPonta(p)"
            >
                <span class="extensao__rotulo">{{ p === 'grave' ? 'Mais grave' : 'Mais aguda' }}</span>
                <span class="extensao__nota">{{ nome(p === 'grave' ? grave : aguda) }}</span>
            </button>
        </div>
        <Botao class="extensao__mic" :variante="ouvindo ? 'secundario' : 'primario'" @click="alternarMic">
            <component :is="ouvindo ? MicOff : Mic" aria-hidden="true" />
            {{ ouvindo ? 'Desligar microfone' : 'Medir pelo microfone' }}
        </Botao>
        <p v-if="ouvindo" class="extensao__texto" aria-live="off">
            Ouvindo: {{ mic.leitura.value ? nome(mic.leitura.value.midi) : 'cante…' }}
        </p>
        <p v-if="erro" class="extensao__texto" role="alert">{{ erro.titulo }}: {{ erro.texto }}</p>
        <TecladoPiano :de="36" :ate="84" :marcas="marcas" rotulo="Teclado da extensão" @tocar="registrar" />
        <p v-if="invertida" class="extensao__texto" role="alert">
            {{
                grave === aguda ? 'As duas pontas estão na mesma nota.' : 'A nota mais grave ficou acima da mais aguda.'
            }}
            Meça uma das duas de novo.
        </p>
    </Cartao>
    <Cartao titulo="Seu naipe provável" variante="destaque">
        <p class="extensao__resultado" role="status">
            <template v-if="provaveis.length">
                {{ DADOS_NAIPE[provaveis[0]!].nome }}
                <span class="extensao__segundo">ou {{ DADOS_NAIPE[provaveis[1]!].nome.toLowerCase() }}</span>
            </template>
            <template v-else>{{ semSugestao }}</template>
        </p>
        <p v-if="provaveis.length" class="extensao__texto">
            Sua extensão tem {{ semitons }} semitons. É só um ponto de partida: quem define o naipe é onde a voz soa
            bonita e descansada. Peça a opinião do regente.
        </p>
        <SeletorNaipe rotulo="Eu canto como" dica="Escolha o naipe para as próximas aulas usarem a sua região." />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region As duas pontas: a escolhida é a que está sendo medida */
.extensao__pontas {
    @apply grid grid-cols-2 gap-3 sm:max-w-md;
}
.extensao__ponta {
    @apply transicao flex cursor-pointer flex-col items-start gap-1 rounded-controle border border-borda bg-superficie-2 p-4 aria-pressed:border-marca;
}
.extensao__rotulo {
    @apply text-legenda text-texto-2;
}
.extensao__nota {
    @apply font-display text-display text-texto;
}
.extensao__mic {
    @apply self-start;
}
/* #endregion */

/* #region Resultado e textos */
.extensao__resultado {
    @apply text-titulo text-texto;
}
.extensao__segundo {
    @apply text-corpo font-normal text-texto-2;
}
.extensao__link {
    @apply alvo-toque self-start text-legenda font-semibold text-marca-clara hover:underline;
}
.extensao__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
