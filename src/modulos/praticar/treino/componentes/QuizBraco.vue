<script setup lang="ts">
// #region Quiz "Notas no braço": encontre a nota pedida na corda indicada
import { onBeforeUnmount, ref, watch } from 'vue'
import { usePedidoSom } from '../../../../compartilhado/pedido-som'
import { audio } from '../../../../compartilhado/audio'
import { formatarAcidentes, type NoteName } from '../../../../compartilhado/teoria'
import { noteNameAt, type StringNumber } from '../../../../compartilhado/teoria'
import {
    CASA_MAXIMA,
    chaveNota,
    gerarPerguntaNota,
    nomeCompleto,
    notaCientifica,
    ondeFica,
    posicoesCorretas,
    verificarNota,
    type Nivel,
    type PerguntaNota,
} from '../../../../compartilhado/treino/perguntas'
import Cartao from '../../../../componentes/Cartao.vue'
import Botao from '../../../../componentes/Botao.vue'
import SeletorNivel from './SeletorNivel.vue'
import PlacarTreino from './PlacarTreino.vue'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import type { NotaBraco, SelecaoCasa } from '../../../../componentes/BracoGuitarra.tipos'
import { usePlacar } from '../usePlacar'

/** Na tela, acidente é ♯, como no resto do app. */
const escrever = (n: NoteName) => formatarAcidentes(nomeCompleto(n))

const nivel = ref<Nivel>('iniciante')
const placar = usePlacar(() => 'notas')
const pergunta = ref<PerguntaNota>(
    gerarPerguntaNota(nivel.value, Math.random, undefined, placar.estatisticas.revisaoHoje),
)
const marcas = ref<NotaBraco[]>([])
const feedback = ref('')
const resolvida = ref(false)
let espera: ReturnType<typeof setTimeout> | undefined
const som = usePedidoSom()

/** Passa para a próxima pergunta, sem repetir a atual. */
function proxima() {
    clearTimeout(espera)
    som.cancelar()
    pergunta.value = gerarPerguntaNota(nivel.value, Math.random, pergunta.value, placar.estatisticas.revisaoHoje)
    marcas.value = []
    feedback.value = ''
    resolvida.value = false
}

/** Feedback no braço: clicada errada em rose, correta em verde (sucesso). */
const marca = (corda: StringNumber, casa: number, tipo: 'certo' | 'errado' | 'revelado'): NotaBraco => ({
    string: corda,
    fret: casa,
    label: noteNameAt(corda, casa) ?? '',
    matiz: tipo === 'errado' ? 'rose' : 'emerald',
    enfase: tipo === 'revelado' ? 'especial' : 'raiz',
})

async function escolher({ string: corda, fret: casa }: SelecaoCasa) {
    if (resolvida.value) return
    const p = pergunta.value
    const acerto = corda === p.corda && verificarNota(p, casa)
    resolvida.value = true
    placar.responder(acerto, chaveNota(p))
    const certas = posicoesCorretas(p)
    // A resposta aparece já; o som pode demorar na primeira vez
    if (acerto) {
        marcas.value = [marca(corda, casa, 'certo')]
        feedback.value = `Isso! ${escrever(p.nota)} ${ondeFica([casa])}.`
        espera = setTimeout(proxima, 900)
    } else {
        marcas.value = [marca(corda, casa, 'errado'), ...certas.map((c) => marca(p.corda, c, 'revelado'))]
        const clicada = noteNameAt(corda, casa)
        feedback.value = `Você tocou em ${clicada ? escrever(clicada) : '?'} (corda ${corda}). O ${escrever(p.nota)} fica ${ondeFica(certas)}.`
    }
    if (await som.ligar()) audio.tocarNota(notaCientifica(p.corda, acerto ? casa : certas[0]!))
}

watch(nivel, proxima)
onBeforeUnmount(() => clearTimeout(espera))
// #endregion
</script>

<template>
    <Cartao class="quiz-braco">
        <SeletorNivel v-model="nivel" />
        <p class="quiz-braco__pergunta" aria-live="polite">
            Encontre o {{ escrever(pergunta.nota) }} na {{ pergunta.corda }}ª corda
        </p>
        <BracoGuitarra
            :frets="CASA_MAXIMA"
            :active-notes="marcas"
            selecionavel
            :desabilitado="resolvida"
            @selecionar="escolher"
        />
        <div class="quiz-braco__rodape">
            <p class="quiz-braco__feedback" role="status">{{ feedback }}</p>
            <Botao v-if="resolvida" variante="primario" @click="proxima">Próxima</Botao>
        </div>
        <PlacarTreino
            :acertos="placar.acertos.value"
            :tentativas="placar.tentativas.value"
            :sequencia="placar.sequencia.value"
            :melhor="placar.estatisticas.dados.melhorSequencia"
            :respostas-hoje="placar.estatisticas.respostasHoje"
            :meta="placar.estatisticas.dados.meta"
        />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Pergunta em destaque e feedback */
.quiz-braco {
    @apply flex flex-col gap-4;
}
.quiz-braco__pergunta {
    @apply text-titulo text-texto;
}
.quiz-braco__rodape {
    @apply flex min-h-10 flex-wrap items-center justify-between gap-3;
}
.quiz-braco__feedback {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
