<script setup lang="ts">
import { ehEspacoLivre } from '../../../compartilhado/atalhos'
import { navegarGrupoRadio } from '../../../compartilhado/navegacao-setas'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Hand, Play, Square } from 'lucide-vue-next'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import Botao from '../../../componentes/Botao.vue'
import NavegacaoPratica from '../componentes/NavegacaoPratica.vue'
import ControleBpm from './componentes/ControleBpm.vue'
import IndicadorTempos from './componentes/IndicadorTempos.vue'
import TreinoRitmo from '../ritmo/TreinoRitmo.vue'
import { MENSAGEM_SOM_INDISPONIVEL } from '../../../compartilhado/audio'
import { metronomo } from '../../../compartilhado/metronomo'
import { COMPASSOS, criarTapTempo, limitarBpm, type Compasso } from '../../../compartilhado/metronomo-calculo'

// #region Estado da tela sincronizado com o motor
// `?bpm=60`: o plano de hoje abre no andamento que ele pede
const pedido = Number(useRoute().query.bpm)
const bpm = ref(pedido ? limitarBpm(pedido) : 80)
const compasso = ref<Compasso>('4/4')
const subdividir = ref(false)
const { tocando, tempoAtual } = metronomo

watch(bpm, (v) => metronomo.definirBpm(limitarBpm(v)), { immediate: true })
// Tocando, o compasso novo entra no próximo tempo 1, sem quebrar o pulso
watch(compasso, (c) => (tocando.value ? metronomo.definirCompassoSeguinte(c) : metronomo.definirCompasso(c)), {
    immediate: true,
})
watch(subdividir, (s) => metronomo.definirSubdivisao(s), { immediate: true })

/** O motor de áudio não baixou: avisa em vez de ficar mudo. */
const semSom = ref(false)
async function alternar() {
    semSom.value = false
    if (tocando.value) return metronomo.parar()
    await metronomo.iniciar().catch(() => (semSom.value = true))
}

const tap = criarTapTempo()
const tocarTap = () => {
    const v = tap.tocar(performance.now())
    if (v !== null) bpm.value = v
}
// #endregion

// #region Atalho: espaço inicia/para (ignorado em campos e botões)
const aoTeclar = (e: KeyboardEvent) => {
    if (!ehEspacoLivre(e)) return
    e.preventDefault()
    void alternar()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => {
    window.removeEventListener('keydown', aoTeclar)
    metronomo.parar()
    // As colcheias são desta tela: não seguem para músicas e ritmos
    metronomo.definirSubdivisao(false)
})
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Praticar" titulo="Metrônomo" />
        <NavegacaoPratica />

        <!-- #region Painel do metrônomo -->
        <Cartao variante="destaque">
            <div class="metronomo">
                <IndicadorTempos :compasso="compasso" :atual="tempoAtual" />
                <ControleBpm v-model="bpm" />
                <div class="metronomo__opcoes">
                    <!-- Compasso: grupo de rádio (Tab entra no escolhido, setas trocam) -->
                    <div
                        class="metronomo__compassos"
                        role="radiogroup"
                        aria-label="Compasso"
                        @keydown="navegarGrupoRadio"
                    >
                        <Botao
                            v-for="c in COMPASSOS"
                            :key="c"
                            tamanho="sm"
                            forma="pilula"
                            role="radio"
                            :ativo="compasso === c"
                            :aria-checked="compasso === c"
                            :tabindex="compasso === c ? 0 : -1"
                            @click="compasso = c"
                        >
                            {{ c }}
                        </Botao>
                    </div>
                    <Botao
                        tamanho="sm"
                        forma="pilula"
                        :ativo="subdividir"
                        :aria-pressed="subdividir"
                        @click="subdividir = !subdividir"
                    >
                        Colcheias
                    </Botao>
                </div>
                <div class="metronomo__acoes">
                    <Botao variante="secundario" @click="tocarTap"><Hand />Marcar tempo</Botao>
                    <Botao variante="primario" @click="alternar">
                        <component :is="tocando ? Square : Play" />{{ tocando ? 'Parar' : 'Iniciar' }}
                    </Botao>
                </div>
                <p class="metronomo__dica">Espaço inicia ou para</p>
            </div>
            <p v-if="semSom" role="alert" class="metronomo__aviso">{{ MENSAGEM_SOM_INDISPONIVEL }}</p>
        </Cartao>
        <!-- #endregion -->

        <TreinoRitmo />
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Painel centrado */
.metronomo {
    @apply flex flex-col items-center gap-6 py-4 text-center;
}
.metronomo__opcoes {
    @apply flex flex-wrap justify-center gap-2;
}
/* Grupo do compasso: mesmo espaçamento das demais opções */
.metronomo__compassos {
    @apply flex flex-wrap justify-center gap-2;
}
/* Tap e Iniciar lado a lado, largura total no celular */
.metronomo__acoes {
    @apply grid w-full max-w-md grid-cols-2 gap-3;
}
.metronomo__dica {
    @apply hidden text-legenda text-texto-3 sm:block;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .metronomo__acoes {
        @apply grid-cols-1;
    }
}
/* Motor de áudio que não baixou */
.metronomo__aviso {
    @apply mt-4 text-center text-corpo text-texto-2;
}
/* #endregion */
</style>
