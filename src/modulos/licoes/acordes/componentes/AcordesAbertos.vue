<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import Botao from '../../../../componentes/Botao.vue'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import LegendaNotas from '../../componentes/LegendaNotas.vue'
import type { Matiz } from '../../../../compartilhado/tema/matizes'
import { openChordDefinitions } from '../acordes.dados'

const { notar } = usePreferencias()

// #region Estado

const chavesAbertos = Object.keys(openChordDefinitions)
const acordeSelecionado = ref<string>(chavesAbertos[0]!)

/** Definição do acorde aberto selecionado. */
const definicao = computed(() => openChordDefinitions[acordeSelecionado.value])

/** Nome curto do acorde (antes do travessão) para o botão. */
const nomeCurto = (chave: string) => openChordDefinitions[chave]?.name.split(' — ')[0] ?? ''

/** Legenda das funções das notas (mesmos matizes dos dados). */
const LEGENDA: { rotulo: string; matiz: Matiz }[] = [
    { rotulo: 'Tônica', matiz: 'indigo' },
    { rotulo: 'Terça', matiz: 'sky' },
    { rotulo: 'Quinta', matiz: 'zinc' },
]

// #endregion
</script>

<template>
    <Cartao
        titulo="Acordes abertos — o ponto de partida"
        subtitulo="As formas mais fáceis: soam incríveis porque usam as cordas soltas como ressonância natural."
    >
        <!-- #region Seletores -->
        <div class="seletor-abertos" role="group" aria-label="Acordes abertos">
            <Botao
                v-for="chave in chavesAbertos"
                :key="chave"
                tamanho="sm"
                forma="pilula"
                :ativo="acordeSelecionado === chave"
                :aria-pressed="acordeSelecionado === chave"
                @click="acordeSelecionado = chave"
            >
                {{ notar(nomeCurto(chave)) }}
            </Botao>
        </div>
        <!-- #endregion -->

        <!-- #region Acorde selecionado -->
        <div v-if="definicao" class="acorde-aberto">
            <div class="acorde-aberto__textos">
                <h3 class="acorde-aberto__nome">{{ notar(definicao.name) }}</h3>
                <p class="acorde-aberto__descricao">{{ definicao.desc }}</p>
                <p class="acorde-aberto__dica"><strong>Dica:</strong> {{ notar(definicao.tip) }}</p>
            </div>
            <BracoGuitarra :active-notes="definicao.notes" :frets="5" :interactive-notes="true" />
            <LegendaNotas :itens="LEGENDA" dica="Toque nas notas para ouvir cada uma." />
        </div>
        <!-- #endregion -->
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Chips de seleção */
.seletor-abertos {
    @apply flex flex-wrap gap-2;
}
/* #endregion */

/* #region Acorde selecionado */
.acorde-aberto {
    @apply flex min-w-0 flex-col gap-4;
}
.acorde-aberto__textos {
    @apply flex flex-col gap-1;
}
.acorde-aberto__nome {
    @apply text-subtitulo text-texto;
}
.acorde-aberto__descricao {
    @apply text-corpo text-texto-2;
}
.acorde-aberto__dica {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
