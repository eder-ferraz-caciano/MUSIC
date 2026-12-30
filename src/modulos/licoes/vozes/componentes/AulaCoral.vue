<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Repeat, Square } from 'lucide-vue-next'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { DADOS_NAIPE, NAIPES } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import { PECAS_CORAL } from '../vozes.dados'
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
const naipe = computed(() => aprendizados.dados.voz.naipe)
const mistura = ref<Mistura>('todas')
const idPeca = ref(PECAS_CORAL[0]!.id)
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
const vozes = computed(() => NAIPES.map((n) => peca.value.vozes[n]))
const { tocando, indices, tocar, parar } = useTocadorVozes({
    bpm,
    volume,
    aoTerminar: () => repetir.value && void tocar(vozes.value),
})
watch(peca, (p) => {
    parar()
    bpm.value = p.bpm
})
const linhas = computed(() =>
    NAIPES.map((n) => ({ nome: DADOS_NAIPE[n].nome, notas: peca.value.vozes[n], minha: n === naipe.value })),
)
// #endregion
</script>

<template>
    <Cartao titulo="Quatro vozes, um acorde">
        <p class="coral__texto">
            O coral divide o acorde entre quatro naipes. O soprano costuma levar a melodia; o baixo segura o chão;
            contralto e tenor completam o meio. Cantar bem a sua parte é ouvir as outras três sem ir atrás delas.
        </p>
    </Cartao>
    <Cartao titulo="Cante a sua voz" :subtitulo="peca.descricao">
        <SeletorNaipe />
        <SeletorOpcoes
            v-model="idPeca"
            rotulo="Trecho"
            :opcoes="PECAS_CORAL.map((p) => ({ id: p.id, rotulo: p.titulo }))"
        />
        <SeletorOpcoes v-if="naipe" v-model="mistura" rotulo="O que ouvir" :opcoes="MISTURAS" />
        <p v-else class="coral__texto">Escolha a sua voz acima para ouvir só ela, deixá-la mais forte ou tirá-la.</p>
        <PautaVozes :linhas="linhas" :indices="indices" />
        <div class="coral__acoes">
            <Botao variante="primario" @click="tocando ? parar() : tocar(vozes)">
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
.coral__acoes {
    @apply flex flex-wrap gap-2;
}
.coral__passos {
    @apply flex max-w-prose list-decimal flex-col gap-2 pl-5 text-corpo text-texto-2 marker:font-mono marker:text-marca;
}
/* #endregion */
</style>
