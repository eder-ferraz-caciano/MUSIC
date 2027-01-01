<script setup lang="ts">
import { Check, Play, Square } from 'lucide-vue-next'
import { computed, onBeforeUnmount, ref } from 'vue'
import BatidaAnimada from '../../../componentes/BatidaAnimada.vue'
import Botao from '../../../componentes/Botao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { BATIDAS, type IdBatida } from '../../../compartilhado/batidas'
import { metronomo, useGolpeDoMetronomo } from '../../../compartilhado/metronomo'

// #region Batida guiada: metrônomo + animação do golpe atual
const props = defineProps<{ batida: IdBatida; bpm: number; acordes: string[] }>()
const emit = defineEmits<{ concluir: [] }>()

const { rotulo } = usePreferencias()
const META_COMPASSOS = 4
const padrao = computed(() => BATIDAS[props.batida])
const tocando = ref(false)
// Golpe e compasso vêm do relógio do áudio (mesmo instante do clique)
const golpeMetronomo = useGolpeDoMetronomo()
const golpe = computed(() => (tocando.value ? golpeMetronomo.value : -1))
const compassos = ref(0)
const vez = computed(() => compassos.value % props.acordes.length)
const acordeAtual = computed(() => props.acordes[vez.value] ?? '')
const cumpriu = ref(false)

let primeiro = -1
const cancelarTempo = metronomo.aoTempo((tempo, compasso, hora) => {
    if (!tocando.value || tempo !== 0) return
    if (primeiro < 0) primeiro = compasso
    metronomo.agendarVisual(() => {
        compassos.value = compasso - primeiro
        if (compassos.value >= META_COMPASSOS) cumpriu.value = true
    }, hora)
})

async function alternar() {
    if (tocando.value) return parar()
    metronomo.definirBpm(props.bpm)
    metronomo.definirCompasso(padrao.value.tempos === 3 ? '3/4' : '4/4')
    metronomo.definirSubdivisao(false)
    primeiro = -1
    compassos.value = 0
    tocando.value = true
    await metronomo.iniciar().catch(parar)
}

function parar() {
    metronomo.parar()
    tocando.value = false
    compassos.value = 0
}
onBeforeUnmount(() => {
    cancelarTempo()
    parar()
})

// #endregion
</script>

<template>
    <div class="passo-batida">
        <p class="passo-batida__info">
            {{ padrao.nome }} · {{ bpm }} BPM · {{ acordes.length > 1 ? 'Acordes' : 'Acorde' }}:
            <template v-for="(a, i) in acordes" :key="i">
                <span v-if="i" aria-hidden="true"> → </span>
                <strong class="passo-batida__acorde" :class="{ 'passo-batida__acorde--agora': tocando && i === vez }">{{
                    rotulo(a)
                }}</strong>
            </template>
            <span class="sr-only" aria-live="polite">{{ tocando ? `Agora: ${rotulo(acordeAtual)}` : '' }}</span>
        </p>
        <BatidaAnimada :padrao="padrao" :bpm="bpm" :tocando="tocando" :golpe-atual="golpe" />
        <p class="passo-batida__meta" aria-live="polite">
            {{
                cumpriu
                    ? 'Boa! Você acompanhou 4 compassos.'
                    : tocando
                      ? `Compasso ${compassos + 1} de ${META_COMPASSOS}`
                      : 'Tente acompanhar por 4 compassos.'
            }}
        </p>
        <div class="passo-batida__acoes">
            <Botao :variante="tocando ? 'secundario' : 'primario'" @click="alternar">
                <component :is="tocando ? Square : Play" aria-hidden="true" />
                {{ tocando ? 'Parar' : 'Tocar com metrônomo' }}
            </Botao>
            <Botao :variante="cumpriu ? 'primario' : 'fantasma'" @click="(parar(), emit('concluir'))">
                <Check aria-hidden="true" />
                Consegui acompanhar
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Informações, animação e ações */
.passo-batida {
    @apply flex flex-col gap-4;
}
.passo-batida__info {
    @apply text-corpo text-texto-2;
}
.passo-batida__acorde {
    @apply text-titulo text-destaque;
}
.passo-batida__acorde--agora {
    @apply underline decoration-marca decoration-4 underline-offset-8;
}
.passo-batida__meta {
    @apply text-legenda font-semibold text-texto-2;
}
.passo-batida__acoes {
    @apply flex flex-wrap items-center gap-3;
}
/* #endregion */
</style>
