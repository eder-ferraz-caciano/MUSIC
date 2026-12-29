<script setup lang="ts">
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import FechamentoLicao from '../componentes/FechamentoLicao.vue'
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import NavegacaoLicoes from '../componentes/NavegacaoLicoes.vue'
import Pagina from '../../../componentes/Pagina.vue'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import { audio } from '../../../compartilhado/audio'
import { useSequenciaNotas } from '../../../compartilhado/sequencia-notas'
import { buildScalesForRoot, ROOT_NOTES, scaleTemplateKeys } from './escalas.dados'
import { TEORIA_ESCALAS } from './escalas.teoria'
import SeletorTom from './componentes/SeletorTom.vue'
import SeletorEscala from './componentes/SeletorEscala.vue'
import SeletorShape from './componentes/SeletorShape.vue'
import PainelBraco from './componentes/PainelBraco.vue'

// #region Configuração de áudio e dependências
audio.definirTimbre(usePreferencias().timbreDasLicoes)

const router = useRouter()
const progresso = useProgressStore()
// #endregion

// #region Estado da tela
const tom = ref(9) // padrão: A (Lá)
const chaveEscala = ref<string>(scaleTemplateKeys[0]!)
const indiceShape = ref(0)
const velocidadeMs = ref(300)
const { notaTocando, tocar } = useSequenciaNotas(velocidadeMs)
// #endregion

// #region Derivados da escala e shape ativos
// Escalas recalculadas para o tom escolhido
const escalas = computed(() => buildScalesForRoot(tom.value))
// Definição da escala escolhida
const escalaAtiva = computed(() => escalas.value[chaveEscala.value]!)
// Shape escolhido dentro da escala
const shapeAtivo = computed(() => escalaAtiva.value?.shapes[indiceShape.value])
// Rótulo legível do tom (ex.: "A (Lá)")
const rotuloTom = computed(() => ROOT_NOTES.find((r) => r.value === tom.value)?.label ?? '')
// Texto de teoria da escala escolhida
const teoriaAtiva = computed(() => TEORIA_ESCALAS[chaveEscala.value] ?? null)

// Quantidade de casas do braço: cobre o shape com folga, mínimo 12
const casasBraco = computed(() => {
    if (!shapeAtivo.value) return 15
    const maior = Math.max(...shapeAtivo.value.notes.map((n) => n.fret))
    return Math.max(maior + 2, 12)
})
// #endregion

// #region Reações a mudanças
// Troca de escala volta para o primeiro shape
watch(chaveEscala, () => {
    indiceShape.value = 0
})

// Troca de tom volta para o primeiro shape
watch(tom, () => {
    indiceShape.value = 0
})
// #endregion

// #region Ações
/** Toca as notas do shape em sequência (da corda grave para a aguda). */
const tocarEscala = () => {
    if (!shapeAtivo.value) return
    tocar([...shapeAtivo.value.notes].sort((a, b) => (b.string !== a.string ? b.string - a.string : a.fret - b.fret)))
}

// Marca a lição como concluída e volta ao painel
const concluirLicao = () => {
    progresso.markLessonComplete('scales')
    router.push('/painel')
}
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <!-- #region Cabeçalho -->
        <CabecalhoPagina sobretitulo="Módulo 3 · Escalas" titulo="Escalas e solos">
            <template #descricao>
                Escolha o <strong>tom</strong> e a escala: os <strong>shapes</strong> mostram cada região do braço.
            </template>
        </CabecalhoPagina>
        <NavegacaoLicoes />
        <!-- #endregion -->

        <!-- #region Seletores compactos: tom, escala e shape logo acima do braço -->
        <section class="seletores" aria-label="Tom, escala e shape">
            <div class="seletores__campos">
                <SeletorTom v-model="tom" />
                <SeletorEscala v-model="chaveEscala" :escalas="escalas" />
            </div>
            <SeletorShape v-if="escalaAtiva" v-model="indiceShape" :escala="escalaAtiva" />
        </section>
        <!-- #endregion -->

        <!-- #region Braço com shape ativo -->
        <PainelBraco
            v-if="shapeAtivo"
            v-model:velocidade="velocidadeMs"
            :escala="escalaAtiva"
            :shape="shapeAtivo"
            :rotulo-tom="rotuloTom"
            :casas="casasBraco"
            :nota-tocando="notaTocando"
            :teoria="teoriaAtiva"
            @tocar="tocarEscala"
        />
        <!-- #endregion -->

        <FechamentoLicao
            exercicio="intervalos"
            titulo-exercicio="intervalos pelo ouvido"
            rotulo="Dominado! Concluir."
            @concluir="concluirLicao"
        />
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Faixa compacta de seletores (tom + escala lado a lado, shapes roláveis) */
.seletores {
    @apply -mb-4 flex flex-col gap-3 sm:-mb-6;
}
.seletores__campos {
    @apply grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 sm:flex sm:w-auto;
}
/* #endregion */
</style>
