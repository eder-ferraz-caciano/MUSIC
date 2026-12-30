<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { mod12, TONS_MAIORES } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import {
    LEVADAS,
    montarDuasMaos,
    PROGRESSOES_TECLADO,
    nomearNoModo,
    vozesDuasMaos,
    type Modo,
} from '../duas-maos.regras'

// #region Aula 5: baixo na esquerda, acorde na direita, em qualquer tom
const preferencias = usePreferencias()
const tom = ref(0)
const modo = ref<Modo>('maior')
const opcoes = computed(() => PROGRESSOES_TECLADO.filter((p) => p.modo === modo.value))
const idProgressao = ref('tres-acordes')
const idLevada = ref('segurar')
const levada = computed(() => LEVADAS.find((l) => l.id === idLevada.value)!)
// Troca pelo tom relativo: as mesmas notas, com outro ponto de repouso
watch(modo, (m) => {
    idProgressao.value = opcoes.value[0]!.id
    tom.value = mod12(tom.value + (m === 'menor' ? 9 : 3))
})
const bpm = ref(72)
const progressao = computed(() => PROGRESSOES_TECLADO.find((p) => p.id === idProgressao.value)!)
const acordes = computed(() => montarDuasMaos(tom.value, progressao.value.graus))
const nomePc = computed(() => nomearNoModo(tom.value, progressao.value.modo))
const tons = computed(() =>
    TONS_MAIORES.map((_, i) => {
        const nome = nomearNoModo(i, modo.value)(i)
        return { id: i, rotulo: preferencias.rotulo(nome + (modo.value === 'menor' ? 'm' : '')) }
    }),
)
const nomear = (midi: number) => nomePc.value(midi % 12)
const cifra = (a: { raiz: number; sufixo: string }) => preferencias.rotulo(nomePc.value(a.raiz) + a.sufixo)
const relativo = computed(() => {
    const outro: Modo = modo.value === 'menor' ? 'maior' : 'menor'
    const pc = mod12(tom.value + (outro === 'menor' ? 9 : 3))
    const nome = nomearNoModo(pc, outro)(pc) + (outro === 'menor' ? 'm' : '')
    return `${tons.value[tom.value]!.rotulo} usa as mesmas notas de ${preferencias.rotulo(nome)}, seu relativo ${outro}.`
})
// #endregion

// #region Tocar em volta contínua; parado, o aluno escolhe o acorde que quer ver
const vozes = computed(() => vozesDuasMaos(acordes.value, levada.value))
const { tocando, indices, entrada, tocar, parar } = useTocadorVozes({
    bpm,
    // O baixo sustenta; a mão direita fica um pouco atrás
    volume: (voz) => (voz === 0 ? 0.9 : 0.65),
    aoTerminar: () => void tocar(vozes.value),
})
const vista = ref(0)
const atual = computed(() =>
    tocando.value ? Math.floor((indices.value[0] ?? 0) / levada.value.baixo.length) : vista.value,
)
watch([tom, idProgressao, idLevada], () => {
    parar()
    vista.value = 0
})
const alternar = () => (tocando.value ? parar() : void tocar(vozes.value, { cliques: levada.value.compasso }))
const contagem = computed(() => (entrada.value && 'conta' in entrada.value ? `Contando: ${entrada.value.conta}` : ''))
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
    <Cartao
        id="exercicio"
        titulo="Baixo e acorde"
        subtitulo="A esquerda toca a nota que dá nome ao acorde. A direita toca o acorde."
    >
        <SeletorOpcoes
            v-model="modo"
            rotulo="Modo"
            :opcoes="[
                { id: 'maior', rotulo: 'Tom maior' },
                { id: 'menor', rotulo: 'Tom menor' },
            ]"
        />
        <SeletorOpcoes
            v-model="idProgressao"
            rotulo="Sequência"
            :opcoes="opcoes.map((p) => ({ id: p.id, rotulo: p.nome }))"
        />
        <p v-if="progressao.dica" class="duas-maos__texto">{{ progressao.dica }}</p>
        <SeletorOpcoes v-model="tom" rotulo="Tom" :opcoes="tons" />
        <p class="duas-maos__texto">{{ relativo }}</p>
        <SeletorOpcoes
            v-model="idLevada"
            rotulo="Levada"
            :opcoes="LEVADAS.map((l) => ({ id: l.id, rotulo: l.rotulo }))"
        />
        <p class="duas-maos__texto">{{ levada.dica }}</p>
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
        <p class="duas-maos__contagem" role="status">{{ contagem }}</p>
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
.duas-maos__contagem {
    @apply min-h-6 text-subtitulo text-destaque;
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
