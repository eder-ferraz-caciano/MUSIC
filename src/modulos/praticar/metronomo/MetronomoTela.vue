<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Hand, Play, Square } from 'lucide-vue-next'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import Botao from '../../../componentes/Botao.vue'
import NavegacaoPratica from '../componentes/NavegacaoPratica.vue'
import ControleBpm from './componentes/ControleBpm.vue'
import IndicadorTempos from './componentes/IndicadorTempos.vue'
import TreinoRitmo from '../ritmo/TreinoRitmo.vue'
import { metronomo } from '../../../compartilhado/metronomo'
import { COMPASSOS, criarTapTempo, limitarBpm, type Compasso } from '../../../compartilhado/metronomo-calculo'

// #region Estado da tela sincronizado com o motor
const bpm = ref(80)
const compasso = ref<Compasso>('4/4')
const subdividir = ref(false)
const { tocando, tempoAtual } = metronomo

watch(bpm, (v) => metronomo.definirBpm(limitarBpm(v)), { immediate: true })
watch(compasso, (c) => metronomo.definirCompasso(c), { immediate: true })
watch(subdividir, (s) => metronomo.definirSubdivisao(s), { immediate: true })

const alternar = () => (tocando.value ? metronomo.parar() : void metronomo.iniciar())

const tap = criarTapTempo()
const tocarTap = () => {
    const v = tap.tocar(performance.now())
    if (v !== null) bpm.value = v
}
// #endregion

// #region Atalho: espaço inicia/para (ignorado em campos e botões)
const aoTeclar = (e: KeyboardEvent) => {
    const alvo = e.target as HTMLElement | null
    if (e.code !== 'Space' || alvo?.closest('input, textarea, select, button, [contenteditable]')) return
    e.preventDefault()
    alternar()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => {
    window.removeEventListener('keydown', aoTeclar)
    metronomo.parar()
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
                <div class="metronomo__opcoes" role="group" aria-label="Compasso">
                    <Botao
                        v-for="c in COMPASSOS"
                        :key="c"
                        tamanho="sm"
                        forma="pilula"
                        :ativo="compasso === c"
                        :aria-pressed="compasso === c"
                        @click="compasso = c"
                    >
                        {{ c }}
                    </Botao>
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
                    <Botao variante="secundario" @click="tocarTap"><Hand />Tap</Botao>
                    <Botao variante="primario" @click="alternar">
                        <component :is="tocando ? Square : Play" />{{ tocando ? 'Parar' : 'Iniciar' }}
                    </Botao>
                </div>
                <p class="metronomo__dica">Espaço inicia ou para</p>
            </div>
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
/* Tap e Iniciar lado a lado, largura total no celular */
.metronomo__acoes {
    @apply grid w-full max-w-md grid-cols-2 gap-3;
}
.metronomo__dica {
    @apply hidden text-legenda text-texto-3 sm:block;
}
/* #endregion */
</style>
