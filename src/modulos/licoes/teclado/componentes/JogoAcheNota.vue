<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useAgendador } from '../../../../compartilhado/agendador'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { mod12, noteName } from '../../../../compartilhado/teoria'
import { useEstatisticasTreino } from '../../../../compartilhado/treino/estatisticas.estado'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'
import { sortearNota } from '../teclado.regras'

// #region Jogo: o app pede uma nota, vale em qualquer oitava; conta só o acerto de primeira
const RODADAS = 8
const PAUSA_MS = 700
const preferencias = usePreferencias()
const agendador = useAgendador()
const estatisticas = useEstatisticasTreino()
const nivel = ref<'brancas' | 'todas'>('brancas')
const rodada = ref(0)
const dePrimeira = ref(0)
const errou = ref(false)
const travado = ref(false)
const marcas = ref<MarcasTeclado>({})
const alvo = ref(0)
const fim = computed(() => rodada.value > RODADAS)
const nomeAlvo = computed(() => preferencias.rotulo(noteName(alvo.value)))

const pedir = () => {
    alvo.value = sortearNota(Math.random, nivel.value === 'todas', rodada.value ? alvo.value : undefined)
    rodada.value++
    errou.value = travado.value = false
    marcas.value = {}
}
const comecar = () => {
    agendador.cancelarTudo()
    rodada.value = dePrimeira.value = 0
    pedir()
}
watch(nivel, () => rodada.value && comecar())

const responder = (midi: number) => {
    if (!rodada.value || fim.value || travado.value) return
    if (mod12(midi) !== alvo.value) {
        errou.value = true
        marcas.value = { [midi]: { tom: 'erro', texto: preferencias.rotulo(noteName(midi)) } }
        return
    }
    estatisticas.registrarNota()
    if (!errou.value) dePrimeira.value++
    travado.value = true
    marcas.value = { [midi]: { tom: 'soando', texto: nomeAlvo.value } }
    agendador.agendar(pedir, PAUSA_MS)
}
const mensagem = computed(() => {
    if (!rodada.value) return 'Sem nomes nas teclas: use os grupos de pretas para se achar.'
    if (fim.value) return `${dePrimeira.value} de ${RODADAS} de primeira.`
    return travado.value ? `Isso, ${nomeAlvo.value}!` : `Toque um ${nomeAlvo.value}`
})
// #endregion
</script>

<template>
    <Cartao id="exercicio" titulo="Jogo: ache a nota" :subtitulo="`${RODADAS} notas, em qualquer oitava.`">
        <SeletorOpcoes
            v-model="nivel"
            rotulo="Teclas"
            :opcoes="[
                { id: 'brancas', rotulo: 'Só brancas' },
                { id: 'todas', rotulo: 'Brancas e pretas' },
            ]"
        />
        <p class="jogo-nota__pedido" role="status">{{ mensagem }}</p>
        <TecladoPiano nomes="marcadas" :marcas="marcas" rotulo="Teclado do jogo" @tocar="responder" />
        <div class="jogo-nota__rodape">
            <Botao v-if="!rodada || fim" variante="primario" @click="comecar">
                {{ fim ? 'Jogar de novo' : 'Começar' }}
            </Botao>
            <p v-else class="jogo-nota__placar">Nota {{ rodada }} de {{ RODADAS }} · {{ dePrimeira }} de primeira</p>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Pedido em destaque e placar */
.jogo-nota__pedido {
    @apply text-titulo text-texto;
}
.jogo-nota__rodape {
    @apply flex min-h-11 items-center;
}
.jogo-nota__placar {
    @apply text-legenda text-texto-2;
}
/* #endregion */
</style>
