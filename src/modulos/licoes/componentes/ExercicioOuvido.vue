<script setup lang="ts">
// #region Uma pergunta de ouvido (intervalo ou maior/menor) com opções grandes
import { computed, onMounted, ref } from 'vue'
import { usePedidoSom } from '../../../compartilhado/pedido-som'
import { useAgendador } from '../../../compartilhado/agendador'
import { audio } from '../../../compartilhado/audio'
import { opcoesOuvido, rotuloResposta, type PerguntaOuvido } from '../../../compartilhado/treino/perguntas'
import { estiloMatiz } from '../../../compartilhado/tema/matizes'
import Botao from '../../../componentes/Botao.vue'

const props = defineProps<{ pergunta: PerguntaOuvido }>()
const emit = defineEmits<{ responder: [acerto: boolean] }>()

const escolhida = ref<string | null>(null)
const opcoes = computed(() => opcoesOuvido(props.pergunta.modo, 'iniciante'))
const erro = estiloMatiz('rose')
// Segunda nota cancelável (ao repetir ou sair da pergunta)
const agendador = useAgendador()

/** Retorno em texto (não só pela cor), lido por leitores de tela. */
const retorno = computed(() => {
    if (!escolhida.value) return ''
    const certa = rotuloResposta(props.pergunta, 'iniciante')
    return escolhida.value === props.pergunta.resposta ? `Certo! Era ${certa}.` : `Não foi dessa vez: era ${certa}.`
})

const som = usePedidoSom()
/** Toca a pergunta: notas em sequência (intervalo) ou juntas (tríade). */
async function ouvir() {
    if (!(await som.ligar())) return
    agendador.cancelarTudo()
    const { modo, notas } = props.pergunta
    if (modo === 'maior-menor') audio.tocarAcorde(notas)
    else {
        audio.tocarNota(notas[0]!)
        agendador.agendar(() => audio.tocarNota(notas[1]!), 650)
    }
}

function responder(id: string) {
    if (escolhida.value) return
    escolhida.value = id
    emit('responder', id === props.pergunta.resposta)
}

const classeOpcao = (id: string) =>
    escolhida.value && id === props.pergunta.resposta
        ? 'opcao-exercicio--certa'
        : escolhida.value === id
          ? 'opcao-exercicio--errada'
          : undefined

onMounted(() => void ouvir().catch(() => undefined))
// #endregion
</script>

<template>
    <div class="exercicio-ouvido" :style="erro">
        <p class="exercicio-ouvido__pergunta">
            {{ pergunta.modo === 'intervalos' ? 'Qual intervalo você ouviu?' : 'O acorde é maior ou menor?' }}
        </p>
        <Botao variante="secundario" @click="ouvir">Ouvir de novo</Botao>
        <div class="exercicio-ouvido__opcoes" role="group" aria-label="Opções de resposta">
            <button
                v-for="o in opcoes"
                :key="o.id"
                type="button"
                class="opcao-exercicio"
                :class="classeOpcao(o.id)"
                :aria-disabled="!!escolhida"
                @click="responder(o.id)"
            >
                {{ o.rotulo }}
            </button>
        </div>
        <p class="exercicio-ouvido__retorno" role="status" aria-live="polite">{{ retorno }}</p>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Pergunta, botão de ouvir e opções */
.exercicio-ouvido {
    @apply flex flex-col items-start gap-3;
}
.exercicio-ouvido__pergunta {
    @apply text-subtitulo text-texto;
}
.exercicio-ouvido__retorno {
    @apply min-h-6 text-corpo text-texto-2;
}
.exercicio-ouvido__opcoes {
    @apply grid w-full grid-cols-2 gap-3 sm:grid-cols-4;
}
/* #endregion */

/* #region Opções com feedback de cor */
.opcao-exercicio {
    @apply min-h-12 rounded-controle border border-borda-forte bg-superficie-2 px-3 text-corpo text-texto transition-colors hover:bg-superficie-3 aria-disabled:cursor-default;
}
.opcao-exercicio--certa {
    @apply border-sucesso text-sucesso;
}
.opcao-exercicio--errada {
    border-color: var(--matiz-400);
    color: var(--matiz-400);
}
/* #endregion */
</style>
