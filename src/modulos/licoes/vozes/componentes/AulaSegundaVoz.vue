<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { MELODIAS, melodiaPorId } from '../../../../compartilhado/melodias/melodias.dados'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { ESCALA_MAIOR, nomearNoTom, TONS_MAIORES, type Direcao } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import { segundaVoz, transporMelodia, type Tessitura } from '../vozes.regras'
import PautaVozes from './PautaVozes.vue'

// #region Aula 6: a segunda voz em terças, no tom e na oitava de quem canta
type Mistura = 'juntas' | 'melodia' | 'segunda'
const preferencias = usePreferencias()
const { naipe } = useAprendizados().dados.voz
const id = ref(MELODIAS[0]!.id)
const tom = ref(0)
const tessitura = ref<Tessitura>(naipe === 'tenor' || naipe === 'baixo' ? 'grave' : 'aguda')
const direcao = ref<Direcao>('acima')
const mistura = ref<Mistura>('juntas')
const bpm = ref(MELODIAS[0]!.bpm)

const melodia = computed(() => melodiaPorId(id.value))
const primeira = computed(() => transporMelodia(melodia.value, tom.value, tessitura.value))
const segunda = computed(() => segundaVoz(primeira.value, tom.value, direcao.value))
const nomePc = computed(() => nomearNoTom(TONS_MAIORES[tom.value]!, ESCALA_MAIOR))
const nomear = (midi: number) => nomePc.value(midi % 12)
const linhas = computed(() => [
    { nome: 'Melodia', notas: primeira.value },
    { nome: 'Segunda', notas: segunda.value, minha: true },
])
const { tocando, indices, tocar, parar } = useTocadorVozes({
    bpm,
    volume: (voz) => (mistura.value === 'juntas' ? 0.75 : (mistura.value === 'melodia') === (voz === 0) ? 0.9 : 0),
})
watch([id, tom, tessitura, direcao], parar)
watch(melodia, (m) => (bpm.value = m.bpm))
// #endregion
</script>

<template>
    <Cartao titulo="Uma escada ao lado da outra">
        <p class="segunda-voz__texto">
            {{
                preferencias.notar(
                    'A segunda voz mais usada anda junto da melodia, a uma terça de distância: se a melodia canta {C}, a segunda canta {E} (acima) ou {A} (abaixo).',
                )
            }}
            Onde uma sobe, a outra sobe também.
        </p>
        <p class="segunda-voz__texto">
            Confie no ouvido no fim da frase: se a terça brigar com o acorde, troque por outra nota dele. Aqui, na terça
            abaixo, a última nota já vem trocada.
        </p>
    </Cartao>
    <Cartao id="exercicio" titulo="Ouça as duas, cante uma">
        <SeletorOpcoes v-model="id" rotulo="Melodia" :opcoes="MELODIAS.map((m) => ({ id: m.id, rotulo: m.titulo }))" />
        <SeletorOpcoes
            v-model="direcao"
            rotulo="Segunda voz"
            :opcoes="[
                { id: 'acima', rotulo: 'Terça acima' },
                { id: 'abaixo', rotulo: 'Terça abaixo' },
            ]"
        />
        <SeletorOpcoes
            v-model="tessitura"
            rotulo="Região"
            :opcoes="[
                { id: 'aguda', rotulo: 'Voz aguda' },
                { id: 'grave', rotulo: 'Voz grave' },
            ]"
        />
        <SeletorOpcoes
            v-model="tom"
            rotulo="Tom"
            :opcoes="TONS_MAIORES.map((t, i) => ({ id: i, rotulo: preferencias.rotulo(t) }))"
        />
        <SeletorOpcoes
            v-model="mistura"
            rotulo="O que ouvir"
            :opcoes="[
                { id: 'juntas', rotulo: 'As duas' },
                { id: 'segunda', rotulo: 'Só a segunda' },
                { id: 'melodia', rotulo: 'Só a melodia' },
            ]"
        />
        <PautaVozes :linhas="linhas" :indices="indices" :nomear="nomear" />
        <Botao class="segunda-voz__tocar" variante="primario" @click="tocando ? parar() : tocar([primeira, segunda])">
            <component :is="tocando ? Square : Play" aria-hidden="true" />{{ tocando ? 'Parar' : 'Tocar' }}
        </Botao>
        <ControleBpm v-model="bpm" />
        <p class="segunda-voz__texto">
            Aprenda ouvindo “Só a segunda”. Depois ponha “Só a melodia” e cante a sua por cima, sem escorregar para a
            dela.
        </p>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Textos e botão */
.segunda-voz__texto {
    @apply max-w-prose text-corpo text-texto-2;
}
.segunda-voz__tocar {
    @apply self-start;
}
/* #endregion */
</style>
