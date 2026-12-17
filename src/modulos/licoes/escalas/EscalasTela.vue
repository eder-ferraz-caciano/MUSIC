<script setup lang="ts">
import BotaoConcluirModulo from '../componentes/BotaoConcluirModulo.vue'
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import MenuTopo from '../../../componentes/MenuTopo.vue'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import { audio } from '../../../compartilhado/audio'
import { useSequenciaNotas } from '../licoes.reproducao'
import { buildScalesForRoot, ROOT_NOTES, scaleTemplateKeys } from './escalas.dados'
import { TEORIA_ESCALAS } from './escalas.teoria'
import SeletorTom from './componentes/SeletorTom.vue'
import SeletorEscala from './componentes/SeletorEscala.vue'
import SeletorShape from './componentes/SeletorShape.vue'
import PainelBraco from './componentes/PainelBraco.vue'

// #region Configuração de áudio e dependências
audio.setPreset('steel')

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
    <div class="tela-escalas">
        <MenuTopo />
        <div class="tela-escalas__conteudo">
            <!-- #region Introdução -->
            <h1 class="tela-escalas__titulo">Módulo Escalas &amp; Solos</h1>
            <p class="tela-escalas__intro">
                Cada escala possui vários <strong>Shapes</strong> que cobrem regiões diferentes do braço. Escolha o
                <strong>tom</strong> e a escala para ver os shapes automaticamente recalculados!
            </p>
            <!-- #endregion -->

            <!-- #region Seletores -->
            <SeletorTom v-model="tom" :rotulo-tom="rotuloTom" />
            <SeletorEscala v-model="chaveEscala" :escalas="escalas" />
            <SeletorShape v-if="escalaAtiva" v-model="indiceShape" :escala="escalaAtiva" />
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

            <!-- #region Conclusão do módulo -->
            <div class="tela-escalas__rodape">
                <BotaoConcluirModulo rotulo="Dominado! Concluir." @concluir="concluirLicao" />
            </div>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Estrutura da tela */
.tela-escalas {
    @apply min-h-screen bg-zinc-950 font-sans text-zinc-50;
}
.tela-escalas__conteudo {
    @apply mx-auto w-[85%] p-4 pb-24 sm:p-12;
}
/* #endregion */

/* #region Introdução */
.tela-escalas__titulo {
    @apply mb-4 text-4xl font-black;
}
.tela-escalas__intro {
    @apply mb-10 max-w-3xl text-lg leading-relaxed text-zinc-300;
}
/* #endregion */
</style>
