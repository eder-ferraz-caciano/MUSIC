<script setup lang="ts">
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import NavegacaoLicoes from '../componentes/NavegacaoLicoes.vue'
import Pagina from '../../../componentes/Pagina.vue'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import FechamentoLicao from '../componentes/FechamentoLicao.vue'
import { useSequenciaNotas } from '../../../compartilhado/sequencia-notas'
import { chordDefinitions } from './acordes.dados'
import AcordesAbertos from './componentes/AcordesAbertos.vue'
import BibliotecaCaged from './componentes/BibliotecaCaged.vue'
import PainelShape from './componentes/PainelShape.vue'

const { notar } = usePreferencias()

// #region Estado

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
    <Pagina largura="ampla">
        <!-- #region Cabeçalho -->
        <CabecalhoPagina sobretitulo="Módulo 2 · Acordes" titulo="Formação de acordes e variações">
            <template #descricao>
                Um acorde é a execução de três ou mais notas simultâneas (Tônica + Terça + Quinta). Cada acorde pode ser
                tocado em <strong>cinco formas</strong> ao longo do braço: são os acordes abertos de
                {{ notar('{C}, {A}, {G}, {E} e {D}') }} levados para outras casas, por isso o nome
                <strong>CAGED</strong>. Escolha o acorde e navegue pelas formas.
            </template>
        </CabecalhoPagina>
        <NavegacaoLicoes />
        <SeletorTimbre />
        <!-- #endregion -->

        <AcordesAbertos />

        <!-- #region Sistema CAGED: biblioteca + painel -->
        <section class="secao-caged" aria-labelledby="titulo-caged">
            <h2 id="titulo-caged" class="secao-caged__titulo">Sistema CAGED — todo o braço</h2>
            <div class="secao-caged__grade">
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
        </section>
        <!-- #endregion -->

        <FechamentoLicao
            exercicio="acordes"
            titulo-exercicio="maior ou menor?"
            rotulo="Concluir lição"
            @concluir="concluirLicao"
        />
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Seção CAGED: lista lateral no desktop, chips acima no celular */
.secao-caged {
    @apply flex flex-col gap-4;
}
.secao-caged__titulo {
    @apply text-titulo text-texto;
}
.secao-caged__grade {
    @apply grid min-w-0 gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6;
}
/* #endregion */
</style>
