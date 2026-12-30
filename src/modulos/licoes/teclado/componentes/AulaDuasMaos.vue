<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { ESCALA_MAIOR, nomearNoTom, TONS_MAIORES } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import { montarDuasMaos, PROGRESSOES_TECLADO, vozesDuasMaos, type Levada } from '../teclado.regras'

// #region Aula 5: baixo na esquerda, acorde na direita, em qualquer tom
const preferencias = usePreferencias()
const tom = ref(0)
const idProgressao = ref('tres-acordes')
const levada = ref<Levada>('segurar')
const bpm = ref(72)
const progressao = computed(() => PROGRESSOES_TECLADO.find((p) => p.id === idProgressao.value)!)
const acordes = computed(() => montarDuasMaos(tom.value, progressao.value.graus))
const nomePc = computed(() => nomearNoTom(TONS_MAIORES[tom.value]!, ESCALA_MAIOR))
const nomear = (midi: number) => nomePc.value(midi % 12)
const cifra = (a: { raiz: number; sufixo: string }) => preferencias.rotulo(nomePc.value(a.raiz) + a.sufixo)
// #endregion

// #region Tocar em volta contínua; parado, o aluno escolhe o acorde que quer ver
const vozes = computed(() => vozesDuasMaos(acordes.value, levada.value))
const { tocando, indices, tocar, parar } = useTocadorVozes({
    bpm,
    // O baixo sustenta; a mão direita fica um pouco atrás
    volume: (voz) => (voz === 0 ? 0.9 : 0.65),
    aoTerminar: () => void tocar(vozes.value),
})
const vista = ref(0)
const atual = computed(() => (tocando.value ? (indices.value[0] ?? 0) : vista.value))
watch([tom, idProgressao, levada], () => {
    parar()
    vista.value = 0
})
const alternar = () => (tocando.value ? parar() : void tocar(vozes.value))
const verAcorde = (i: number) => {
    parar()
    vista.value = i
}
const acorde = computed(() => acordes.value[atual.value]!)
const esquerda = computed<MarcasTeclado>(() => ({ [acorde.value.baixo]: { tom: 'outra-mao' } }))
const direita = computed<MarcasTeclado>(() =>
    Object.fromEntries(acorde.value.direita.map((m) => [m, { tom: 'nota' } as const])),
)
// #endregion
</script>

<template>
    <Cartao titulo="Baixo e acorde" subtitulo="A esquerda toca a nota que dá nome ao acorde. A direita toca o acorde.">
        <SeletorOpcoes
            v-model="idProgressao"
            rotulo="Sequência"
            :opcoes="PROGRESSOES_TECLADO.map((p) => ({ id: p.id, rotulo: p.nome }))"
        />
        <SeletorOpcoes
            v-model="tom"
            rotulo="Tom"
            :opcoes="TONS_MAIORES.map((t, i) => ({ id: i, rotulo: preferencias.rotulo(t) }))"
        />
        <SeletorOpcoes
            v-model="levada"
            rotulo="Mão direita"
            :opcoes="[
                { id: 'segurar', rotulo: 'Segura 4 tempos' },
                { id: 'pulsar', rotulo: 'Toca em cada tempo' },
            ]"
        />
        <ol class="duas-maos__sequencia">
            <li v-for="(a, i) in acordes" :key="i">
                <button
                    type="button"
                    class="duas-maos__acorde"
                    :class="{ 'duas-maos__acorde--atual': i === atual }"
                    :aria-current="i === atual ? 'step' : undefined"
                    @click="verAcorde(i)"
                >
                    <span class="duas-maos__cifra">{{ cifra(a) }}</span>
                    <span class="duas-maos__grau">{{ a.romano }}</span>
                </button>
            </li>
        </ol>
        <!-- Um trecho do teclado por mão: as duas ficam à vista também no celular -->
        <div class="duas-maos__teclados">
            <div class="duas-maos__mao">
                <p class="duas-maos__legenda">Mão esquerda, nos graves</p>
                <TecladoPiano :de="36" :ate="47" :marcas="esquerda" :nomear="nomear" rotulo="Mão esquerda" />
            </div>
            <div class="duas-maos__mao">
                <p class="duas-maos__legenda">Mão direita, no meio</p>
                <TecladoPiano :de="53" :ate="79" :marcas="direita" :nomear="nomear" rotulo="Mão direita" />
            </div>
        </div>
        <Botao class="duas-maos__tocar" variante="primario" @click="alternar">
            <component :is="tocando ? Square : Play" aria-hidden="true" />{{ tocando ? 'Parar' : 'Tocar a sequência' }}
        </Botao>
        <ControleBpm v-model="bpm" />
    </Cartao>
    <Cartao titulo="Para juntar as mãos">
        <ol class="duas-maos__passos">
            <li>Só a esquerda: uma nota por acorde, sem olhar.</li>
            <li>Só a direita: repare que sempre há um dedo que quase não anda.</li>
            <li>As duas juntas, bem devagar. Só aumente o andamento depois de três voltas limpas.</li>
        </ol>
        <p class="duas-maos__texto">
            <strong>Com a banda ou na igreja:</strong> se há contrabaixo, toque menos na esquerda. Segure os acordes
            enquanto alguém canta e preencha só nas pausas.
        </p>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Sequência de acordes: o atual em destaque */
.duas-maos__sequencia {
    @apply flex flex-wrap gap-2;
}
.duas-maos__acorde {
    @apply transicao flex min-h-14 min-w-16 cursor-pointer flex-col items-center justify-center rounded-controle border border-borda bg-superficie-2 px-3 hover:border-borda-forte;
}
.duas-maos__acorde--atual {
    @apply border-destaque bg-destaque/15;
}
.duas-maos__cifra {
    @apply text-subtitulo text-texto;
}
.duas-maos__grau {
    @apply font-mono text-legenda text-texto-2;
}
.duas-maos__teclados {
    @apply grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,16fr)];
}
.duas-maos__mao {
    @apply flex min-w-0 flex-col gap-2;
}
.duas-maos__legenda {
    @apply text-legenda text-texto-2;
}
.duas-maos__tocar {
    @apply self-start;
}
/* #endregion */

/* #region Passos de estudo */
.duas-maos__passos {
    @apply flex max-w-prose list-decimal flex-col gap-2 pl-5 text-corpo text-texto-2 marker:font-mono marker:text-marca;
}
.duas-maos__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
/* #endregion */
</style>
