<script setup lang="ts">
// #region Treino de ouvido: intervalos melódicos ou tríade maior/menor
import { computed, ref, watch } from 'vue'
import { usePedidoSom } from '../../../../compartilhado/pedido-som'
import { audio } from '../../../../compartilhado/audio'
import { useAgendador } from '../../../../compartilhado/agendador'
import AvisoSom from '../../../../componentes/AvisoSom.vue'
import {
    chaveOuvido,
    gerarPerguntaOuvido,
    opcoesOuvido,
    rotuloResposta,
    type ModoOuvido,
    type Nivel,
    type PerguntaOuvido,
} from '../../../../compartilhado/treino/perguntas'
import { estiloMatiz } from '../../../../compartilhado/tema/matizes'
import Cartao from '../../../../componentes/Cartao.vue'
import Botao from '../../../../componentes/Botao.vue'
import SeletorNivel from './SeletorNivel.vue'
import PlacarTreino from './PlacarTreino.vue'
import { usePlacar } from '../usePlacar'

const MODOS: readonly { id: ModoOuvido; rotulo: string }[] = [
    { id: 'intervalos', rotulo: 'Intervalos' },
    { id: 'maior-menor', rotulo: 'Maior ou menor' },
]

const modo = ref<ModoOuvido>('intervalos')
const nivel = ref<Nivel>('iniciante')
const placar = usePlacar(() => modo.value)
const gerar = (anterior?: PerguntaOuvido) =>
    gerarPerguntaOuvido(modo.value, nivel.value, Math.random, anterior, placar.estatisticas.revisaoHoje)
const pergunta = ref<PerguntaOuvido>(gerar())
const escolhida = ref<string | null>(null)
const opcoes = computed(() => opcoesOuvido(modo.value, nivel.value))
const certo = computed(() => escolhida.value === pergunta.value.resposta)
const erro = estiloMatiz('rose')

// Segunda nota cancelada ao sair da tela ou ao ouvir de novo (sem nota fantasma)
const agendador = useAgendador()

const som = usePedidoSom()
/** Toca a pergunta: notas em sequência (intervalo) ou juntas (tríade). */
async function ouvir() {
    agendador.cancelarTudo()
    if (!(await som.ligar())) return
    const [a, b] = pergunta.value.notas
    if (pergunta.value.modo === 'maior-menor') audio.tocarAcorde(pergunta.value.notas)
    else {
        audio.tocarNota(a!)
        agendador.agendar(() => audio.tocarNota(b!), 650)
    }
}

function proxima() {
    pergunta.value = gerar(pergunta.value)
    escolhida.value = null
    void ouvir()
}

function responder(id: string) {
    if (escolhida.value) return
    escolhida.value = id
    placar.responder(id === pergunta.value.resposta, chaveOuvido(pergunta.value))
}

const classeOpcao = (id: string) =>
    escolhida.value && id === pergunta.value.resposta
        ? 'opcao-ouvido--certa'
        : escolhida.value === id
          ? 'opcao-ouvido--errada'
          : undefined

watch([modo, nivel], () => {
    pergunta.value = gerar()
    escolhida.value = null
})
// #endregion
</script>

<template>
    <Cartao class="treino-ouvido" :style="erro">
        <div class="treino-ouvido__controles">
            <div class="treino-ouvido__modos" role="group" aria-label="Modo do treino de ouvido">
                <Botao
                    v-for="m in MODOS"
                    :key="m.id"
                    tamanho="sm"
                    :ativo="modo === m.id"
                    :aria-pressed="modo === m.id"
                    @click="modo = m.id"
                >
                    {{ m.rotulo }}
                </Botao>
            </div>
            <SeletorNivel v-if="modo === 'intervalos'" v-model="nivel" />
        </div>
        <p class="treino-ouvido__pergunta" aria-live="polite">
            {{ modo === 'intervalos' ? 'Qual intervalo você ouviu?' : 'O acorde é maior ou menor?' }}
        </p>
        <AvisoSom />
        <Botao variante="primario" @click="ouvir">{{ escolhida ? 'Ouvir de novo' : 'Ouvir' }}</Botao>
        <div class="treino-ouvido__opcoes" role="group" aria-label="Opções de resposta">
            <button
                v-for="o in opcoes"
                :key="o.id"
                type="button"
                class="opcao-ouvido"
                :class="classeOpcao(o.id)"
                :aria-disabled="!!escolhida"
                @click="responder(o.id)"
            >
                {{ o.rotulo }}
            </button>
        </div>
        <div class="treino-ouvido__rodape">
            <p class="treino-ouvido__feedback" role="status">
                <template v-if="escolhida">
                    {{ certo ? 'Correto!' : 'Errado.' }} Resposta: {{ rotuloResposta(pergunta, nivel) }}.
                </template>
            </p>
            <Botao v-if="escolhida" variante="primario" @click="proxima">Próxima</Botao>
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

/* #region Layout do cartão */
.treino-ouvido {
    @apply flex flex-col items-start gap-4;
}
.treino-ouvido__controles,
.treino-ouvido__modos {
    @apply flex flex-wrap gap-2;
}
.treino-ouvido__pergunta {
    @apply text-titulo text-texto;
}
.treino-ouvido__opcoes {
    @apply grid w-full grid-cols-2 gap-3 sm:grid-cols-4;
}
.treino-ouvido__rodape {
    @apply flex min-h-10 w-full flex-wrap items-center justify-between gap-3;
}
.treino-ouvido__feedback {
    @apply text-corpo text-texto-2;
}
/* #endregion */

/* #region Opções grandes com feedback de cor */
.opcao-ouvido {
    @apply min-h-14 rounded-controle border border-borda-forte bg-superficie-2 px-3 text-subtitulo text-texto transition-colors hover:bg-superficie-3 aria-disabled:cursor-default;
}
.opcao-ouvido--certa {
    @apply border-sucesso text-sucesso;
}
.opcao-ouvido--errada {
    border-color: var(--matiz-400);
    color: var(--matiz-400);
}
/* #endregion */
</style>
