<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import { useAprendizados } from '../../../../compartilhado/aprendizados/aprendizados.estado'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { noteName } from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import ControleBpm from '../../../../componentes/ControleBpm.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import { notasDoAquecimento, tonicasDoAquecimento, VOCALISES } from '../vozes.dados'
import SeletorNaipe from './SeletorNaipe.vue'

// #region Aula 4: o piano toca o exercício e sobe meio tom a cada volta
const preferencias = usePreferencias()
const aprendizados = useAprendizados()
const naipe = computed(() => aprendizados.dados.voz.naipe)
const id = ref(VOCALISES[0]!.id)
const vocalise = computed(() => VOCALISES.find((v) => v.id === id.value)!)
const bpm = ref(100)
const { tocando, indices, tocar, parar } = useTocadorVozes({ bpm })
const tonicas = computed(() => (naipe.value ? tonicasDoAquecimento(vocalise.value, naipe.value) : []))
const notas = computed(() => notasDoAquecimento(vocalise.value, tonicas.value))
watch([naipe, id], parar)

// Cada volta: tônica, padrão e pausa
const porVolta = computed(() => vocalise.value.semitons.length + 2)
const indice = computed(() => indices.value[0] ?? 0)
const volta = computed(() => Math.floor(indice.value / porVolta.value))
const marcas = computed<MarcasTeclado>(() => {
    // Parado, mostra a nota em que o exercício começa
    if (!tocando.value) return tonicas.value.length ? { [tonicas.value[0]!]: { tom: 'nota' } } : {}
    const midi = notas.value[indice.value]?.midi
    return midi == null ? {} : { [midi]: { tom: 'soando' } }
})
const situacao = computed(() => {
    if (!tocando.value) return `Cante “${vocalise.value.silaba}”. ${vocalise.value.dica}`
    const dentro = indice.value % porVolta.value
    if (dentro === 0) return `Escute o tom: ${preferencias.rotulo(noteName(tonicas.value[volta.value]!))}`
    return dentro === porVolta.value - 1 ? 'Respire' : `Cante “${vocalise.value.silaba}”`
})
// #endregion
</script>

<template>
    <Cartao
        id="exercicio"
        titulo="Aqueça com o piano"
        subtitulo="Cinco minutos antes do ensaio. Pare quando a nota deixar de ser fácil."
    >
        <SeletorNaipe />
        <template v-if="naipe">
            <SeletorOpcoes
                v-model="id"
                rotulo="Exercício"
                :opcoes="VOCALISES.map((v) => ({ id: v.id, rotulo: v.titulo }))"
            />
            <p class="aquecimento__situacao" role="status">{{ situacao }}</p>
            <TecladoPiano :de="36" :ate="84" :marcas="marcas" rotulo="Teclado do aquecimento" />
            <p v-if="tocando" class="aquecimento__volta">Tom {{ volta + 1 }} de {{ tonicas.length }}</p>
            <Botao class="aquecimento__tocar" variante="primario" @click="tocando ? parar() : tocar([notas])">
                <component :is="tocando ? Square : Play" aria-hidden="true" />{{ tocando ? 'Parar' : 'Começar' }}
            </Botao>
            <ControleBpm v-model="bpm" />
        </template>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region O que fazer agora, volta e botão */
.aquecimento__situacao {
    @apply flex min-h-12 items-center text-subtitulo text-texto;
}
.aquecimento__volta {
    @apply text-legenda text-texto-2;
}
.aquecimento__tocar {
    @apply self-start;
}
/* #endregion */
</style>
