<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Repeat, Square } from 'lucide-vue-next'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { DADOS_NAIPE, mod12, NAIPES, TONS_MAIORES } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import { HINOS } from '../hinos.dados'
import { PECAS_CORAL } from '../vozes.dados'
import { cliquesDeEntrada, fraseDaVoz, nomearNoCoral, tonsDaPeca, transporVoz } from '../vozes.regras'
import PautaVozes from './PautaVozes.vue'
import SeletorNaipe from './SeletorNaipe.vue'

// #region Aula 5: aprender a própria voz sozinha, depois no meio das outras, depois sem ajuda
type Mistura = 'todas' | 'minha' | 'destaque' | 'sem-minha'
const MISTURAS: readonly { id: Mistura; rotulo: string }[] = [
    { id: 'todas', rotulo: 'Todas iguais' },
    { id: 'minha', rotulo: 'Só a minha' },
    { id: 'destaque', rotulo: 'A minha mais forte' },
    { id: 'sem-minha', rotulo: 'Sem a minha' },
]
const aprendizados = useAprendizados()
const preferencias = usePreferencias()
const naipe = computed(() => aprendizados.dados.voz.naipe)
const mistura = ref<Mistura>('todas')
const idPeca = ref(aprendizados.concluida('vozes', 'coral') ? HINOS[0]!.id : PECAS_CORAL[0]!.id)
const peca = computed(() => PECAS_CORAL.find((p) => p.id === idPeca.value)!)
const bpm = ref(peca.value.bpm)
const repetir = ref(false)

const volume = (voz: number) => {
    const minha = NAIPES[voz] === naipe.value
    if (!naipe.value || mistura.value === 'todas') return 0.7
    if (mistura.value === 'minha') return minha ? 0.9 : 0
    if (mistura.value === 'sem-minha') return minha ? 0 : 0.7
    return minha ? 1 : 0.3
}
const desvio = ref(0)
const tons = computed(() => tonsDaPeca(peca.value))
const nomePc = computed(() => nomearNoCoral(mod12(peca.value.tonica + desvio.value)))
/** Frase em estudo; -1 = a música toda. */
const frase = ref(-1)
const frases = computed(() => peca.value.frases ?? [])
const nomear = (midi: number) => nomePc.value(mod12(midi))
const vozes = computed(() =>
    NAIPES.map((n) => {
        const voz = transporVoz(peca.value.vozes[n], desvio.value)
        return frase.value < 0 ? voz : fraseDaVoz(voz, frases.value, frase.value)
    }),
)
const { tocando, indices, entrada, tocar, parar } = useTocadorVozes({
    bpm,
    volume,
    aoTerminar: () => repetir.value && void tocar(vozes.value),
})
watch(peca, (p) => {
    parar()
    desvio.value = 0
    frase.value = -1
    bpm.value = p.bpm
})
watch([desvio, frase], parar)
const linhas = computed(() =>
    NAIPES.map((n, i) => ({ nome: DADOS_NAIPE[n].nome, notas: vozes.value[i]!, minha: n === naipe.value })),
)

// Entrada: do baixo ao soprano, como o regente faz; em "Só a minha", só a nota da pessoa
const primeiras = computed(() => vozes.value.map((v) => v.find((n) => n.midi !== null)!.midi!))
const comecar = () => {
    const notas = primeiras.value
        .map((midi, voz) => ({ voz, midi }))
        .filter(({ voz }) => mistura.value !== 'minha' || !naipe.value || NAIPES[voz] === naipe.value)
        .reverse()
    void tocar(vozes.value, { cliques: cliquesDeEntrada(peca.value), notas })
}
const nota = (voz: number) => preferencias.rotulo(nomear(primeiras.value[voz]!))
const aviso = computed(() => {
    const e = entrada.value
    if (e)
        return 'conta' in e
            ? `Entre depois do ${cliquesDeEntrada(peca.value)}: ${e.conta}`
            : `${DADOS_NAIPE[NAIPES[e.voz]!].nome}: ${nota(e.voz)}`
    if (tocando.value) return 'Cante!'
    return naipe.value
        ? `Sua primeira nota: ${nota(NAIPES.indexOf(naipe.value))}`
        : 'Antes de tocar, cada voz ouve a sua nota.'
})
// #endregion
</script>

<template>
    <Cartao titulo="Quatro vozes, um acorde">
        <p class="coral__texto">
            O coral divide o acorde entre quatro naipes. O soprano costuma levar a melodia; o baixo segura o chão;
            contralto e tenor completam o meio. Cantar bem a sua parte é ouvir as outras três sem ir atrás delas.
        </p>
    </Cartao>
    <Cartao id="exercicio" titulo="Cante a sua voz" :subtitulo="peca.descricao">
        <SeletorNaipe />
        <SeletorOpcoes
            v-model="idPeca"
            rotulo="Música"
            :opcoes="PECAS_CORAL.map((p) => ({ id: p.id, rotulo: p.titulo }))"
        />
        <SeletorOpcoes
            v-model="desvio"
            rotulo="Tom"
            :opcoes="tons.map((t) => ({ id: t.desvio, rotulo: preferencias.rotulo(TONS_MAIORES[t.tom]!) }))"
        />
        <SeletorOpcoes
            v-if="frases.length"
            v-model="frase"
            rotulo="Trecho"
            :opcoes="[{ id: -1, rotulo: 'Inteira' }, ...frases.map((_, i) => ({ id: i, rotulo: `Frase ${i + 1}` }))]"
        />
        <SeletorOpcoes v-if="naipe" v-model="mistura" rotulo="O que ouvir" :opcoes="MISTURAS" />
        <p v-else class="coral__texto">Escolha a sua voz acima para ouvir só ela, deixá-la mais forte ou tirá-la.</p>
        <p class="coral__aviso" role="status">{{ aviso }}</p>
        <PautaVozes :linhas="linhas" :indices="indices" :nomear="nomear" />
        <div class="coral__acoes">
            <Botao variante="primario" @click="tocando ? parar() : comecar()">
                <component :is="tocando ? Square : Play" aria-hidden="true" />{{ tocando ? 'Parar' : 'Tocar' }}
            </Botao>
            <Botao :ativo="repetir" :aria-pressed="repetir" @click="repetir = !repetir">
                <Repeat aria-hidden="true" />Repetir
            </Botao>
        </div>
        <ControleBpm v-model="bpm" />
        <ol v-if="naipe" class="coral__passos">
            <li>“Só a minha”: cante junto em “lá” até decorar.</li>
            <li>“A minha mais forte”: continue na sua, agora ouvindo as outras.</li>
            <li>“Sem a minha”: o lugar está vazio, e quem completa o acorde é você.</li>
        </ol>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Textos, passos e ações */
.coral__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
.coral__aviso {
    @apply text-subtitulo text-destaque;
}
.coral__acoes {
    @apply flex flex-wrap gap-2;
}
.coral__passos {
    @apply flex max-w-prose list-decimal flex-col gap-2 pl-5 text-corpo text-texto-2 marker:font-mono marker:text-marca;
}
/* #endregion */
</style>
