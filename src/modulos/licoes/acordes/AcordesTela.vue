<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Music } from 'lucide-vue-next'
import MenuTopo from '../../../componentes/MenuTopo.vue'
import { audio } from '../../../compartilhado/audio'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import BotaoConcluirModulo from '../componentes/BotaoConcluirModulo.vue'
import { useSequenciaNotas } from '../licoes.reproducao'
import { chordDefinitions } from './acordes.dados'
import AcordesAbertos from './componentes/AcordesAbertos.vue'
import BibliotecaCaged from './componentes/BibliotecaCaged.vue'
import PainelShape from './componentes/PainelShape.vue'

// #region Estado

audio.setPreset('steel')

const roteador = useRouter()
const progresso = useProgressStore()

const acordeAtual = ref<string>(Object.keys(chordDefinitions)[0]!)
const indiceShape = ref(0)
const velocidadeMs = ref(250)
const { notaTocando, tocar } = useSequenciaNotas(velocidadeMs)

/** Definição do acorde CAGED selecionado. */
const definicaoAtiva = computed(() => chordDefinitions[acordeAtual.value])

// #endregion

// #region Ações

/** Troca o acorde e volta ao primeiro shape. */
const selecionarAcorde = (chave: string) => {
    acordeAtual.value = chave
    indiceShape.value = 0
}

/** Toca as notas do shape em sequência (da corda grave para a aguda). */
const tocarAcordeAtual = () => {
    const shape = definicaoAtiva.value?.shapes[indiceShape.value]
    if (!shape) return
    tocar([...shape.notes].sort((a, b) => b.string - a.string))
}

/** Marca a lição como concluída e volta ao painel. */
const concluirLicao = () => {
    progresso.markLessonComplete('chords')
    roteador.push('/painel')
}

// #endregion
</script>

<template>
    <div class="tela-acordes">
        <MenuTopo />
        <main class="tela-acordes__conteudo">
            <!-- #region Introdução -->
            <h1 class="tela-acordes__titulo">
                <Music class="tela-acordes__icone" aria-hidden="true" /> Formação de Acordes e Variações
            </h1>
            <p class="tela-acordes__intro">
                Um acorde é a execução de três ou mais notas simultâneas (Tônica + Terça + Quinta). Cada acorde pode ser
                tocado em <strong>múltiplos shapes (CAGED)</strong> ao longo do braço inteiro! Selecione o acorde e
                navegue pelos shapes.
            </p>
            <!-- #endregion -->

            <AcordesAbertos />

            <!-- #region Sistema CAGED -->
            <div class="secao-caged">
                <span class="secao-caged__barra" aria-hidden="true"></span>
                <h2 class="secao-caged__titulo">Sistema CAGED — Todo o Braço</h2>
            </div>
            <div class="grade-caged">
                <BibliotecaCaged :selecionado="acordeAtual" @selecionar="selecionarAcorde" />
                <PainelShape
                    v-if="definicaoAtiva"
                    v-model:indice-shape="indiceShape"
                    v-model:velocidade-ms="velocidadeMs"
                    :definicao="definicaoAtiva"
                    :nota-tocando="notaTocando"
                    @tocar="tocarAcordeAtual"
                />
            </div>
            <!-- #endregion -->

            <!-- #region Conclusão -->
            <div class="tela-acordes__rodape">
                <BotaoConcluirModulo rotulo="Concluir Acordes" @concluir="concluirLicao" />
            </div>
            <!-- #endregion -->
        </main>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Tela */
.tela-acordes {
    @apply min-h-screen bg-zinc-950 font-sans text-zinc-50;
}
.tela-acordes__conteudo {
    @apply mx-auto w-[85%] p-4 pb-24 sm:p-12;
}
.tela-acordes__titulo {
    @apply mb-4 flex items-center gap-3 text-3xl font-black sm:text-4xl;
}
.tela-acordes__icone {
    @apply h-8 w-8 text-amber-500;
}
.tela-acordes__intro {
    @apply mb-10 max-w-3xl text-zinc-400;
}
.tela-acordes__rodape {
    @apply flex justify-end;
}
/* #endregion */

/* #region Seção CAGED */
.secao-caged {
    @apply mb-6 flex items-center gap-3;
}
.secao-caged__barra {
    @apply block h-8 w-1.5 rounded-full bg-amber-500;
}
.secao-caged__titulo {
    @apply text-xl font-bold text-zinc-100;
}
.grade-caged {
    @apply mb-12 grid gap-6 lg:grid-cols-4;
}
/* #endregion */
</style>
