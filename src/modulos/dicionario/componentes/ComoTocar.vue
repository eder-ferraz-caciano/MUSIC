<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ChevronDown, Play, SlidersHorizontal } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { RHYTHMS } from '../dados/ritmos'
import { OPCOES_TEMPO, useEstadoDicionario } from '../dicionario.estado'

// #region Estado compartilhado: ataque e andamento valem para as duas abas
const { ritmoId, andamento, ritmoAtual, previaRitmo } = useEstadoDicionario()

// Nomes didáticos por ataque; os demais usam o nome/descrição dos dados
const DIDATICO: Record<string, { nome: string; descricao: string }> = {
    block: { nome: 'Bloco', descricao: 'Todas as cordas juntas, de uma vez.' },
    down: { nome: 'Batida para baixo', descricao: 'Uma palhetada do grave ao agudo.' },
    balada: { nome: 'Balada', descricao: 'Batidas baixo-baixo-cima-baixo-cima.' },
    arp_up: { nome: 'Arpejo subindo', descricao: 'Uma corda por vez, do grave ao agudo.' },
    arp_updown: { nome: 'Arpejo sobe-e-desce', descricao: 'Sobe pelas cordas e volta.' },
    dedilhado: { nome: 'Dedilhado', descricao: 'Baixo alternado com as cordas agudas.' },
}
const ATAQUES = RHYTHMS.map((r) => ({
    id: r.id,
    nome: DIDATICO[r.id]?.nome ?? r.name,
    descricao: DIDATICO[r.id]?.descricao ?? r.desc,
}))
// #endregion

// #region Abre/fecha o painel: Esc e clique fora fecham
const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)
const gatilho = ref<HTMLButtonElement | null>(null)

const aoClicarFora = (e: PointerEvent) => {
    if (aberto.value && raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
}
const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && aberto.value) {
        aberto.value = false
        gatilho.value?.focus()
    }
}
onMounted(() => {
    document.addEventListener('pointerdown', aoClicarFora)
    document.addEventListener('keydown', aoTeclar)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', aoClicarFora)
    document.removeEventListener('keydown', aoTeclar)
})
// #endregion
</script>

<template>
    <div ref="raiz" class="como-tocar">
        <button
            ref="gatilho"
            type="button"
            class="como-tocar__gatilho"
            :class="{ 'como-tocar__gatilho--aberto': aberto }"
            aria-haspopup="dialog"
            :aria-expanded="aberto"
            aria-controls="como-tocar-painel"
            @click="aberto = !aberto"
        >
            <SlidersHorizontal class="como-tocar__icone" aria-hidden="true" />
            Como tocar
            <ChevronDown class="como-tocar__icone" aria-hidden="true" />
        </button>

        <div v-if="aberto" id="como-tocar-painel" class="como-tocar__painel" role="dialog" aria-label="Como tocar">
            <!-- #region Estilo de ataque -->
            <p id="como-tocar-ataque" class="como-tocar__rotulo">Estilo de ataque</p>
            <div class="ataques" role="radiogroup" aria-labelledby="como-tocar-ataque">
                <button
                    v-for="a in ATAQUES"
                    :key="a.id"
                    type="button"
                    role="radio"
                    class="ataque"
                    :class="{ 'ataque--ativo': ritmoId === a.id }"
                    :aria-checked="ritmoId === a.id"
                    @click="ritmoId = a.id"
                >
                    <span class="ataque__nome">{{ a.nome }}</span>
                    <span class="ataque__descricao">{{ a.descricao }}</span>
                </button>
            </div>
            <!-- #endregion -->

            <!-- #region Andamento + exemplo -->
            <p id="como-tocar-andamento" class="como-tocar__rotulo">Andamento</p>
            <div class="como-tocar__rodape">
                <div class="andamentos" role="radiogroup" aria-labelledby="como-tocar-andamento">
                    <button
                        v-for="t in OPCOES_TEMPO"
                        :key="t.valor"
                        type="button"
                        role="radio"
                        class="andamento"
                        :class="{ 'andamento--ativo': andamento === t.valor }"
                        :aria-checked="andamento === t.valor"
                        @click="andamento = t.valor"
                    >
                        {{ t.rotulo }}
                    </button>
                </div>
                <Botao
                    variante="primario"
                    tamanho="sm"
                    :aria-label="`Ouvir exemplo: ${ritmoAtual.name}`"
                    @click="previaRitmo"
                >
                    <Play fill="currentColor" aria-hidden="true" />
                    Ouvir exemplo
                </Botao>
            </div>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Gatilho no cabeçalho */
.como-tocar {
    @apply relative;
}
.como-tocar__gatilho {
    @apply transicao flex h-9 items-center gap-2 rounded-full border border-borda bg-superficie-1 px-3.5 text-legenda font-semibold text-texto-2 hover:border-borda-forte hover:text-texto;
}
.como-tocar__gatilho--aberto,
.como-tocar__gatilho--aberto:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.como-tocar__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */

/* #region Painel: fixo e com largura da tela no celular, ancorado no desktop */
.como-tocar__painel {
    @apply fixed inset-x-3 top-16 z-50 flex max-h-[calc(100dvh-9rem)] flex-col gap-2 overflow-y-auto rounded-painel border border-borda-forte bg-superficie-2 p-4 shadow-elevada sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[26rem];
}
.como-tocar__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.como-tocar__rodape {
    @apply flex flex-wrap items-center justify-between gap-2;
}
/* #endregion */

/* #region Opções de ataque (nome + uma linha de descrição) */
.ataques {
    @apply mb-2 grid gap-1.5 grid-cols-2;
}
.ataque {
    @apply transicao flex flex-col items-start gap-0.5 rounded-controle border border-borda bg-superficie-1 px-3 py-2 text-left hover:border-borda-forte;
}
.ataque--ativo,
.ataque--ativo:hover {
    @apply border-marca/60 bg-marca/15;
}
.ataque__nome {
    @apply text-legenda font-semibold text-texto;
}
.ataque__descricao {
    @apply text-legenda text-texto-3;
}
/* #endregion */

/* #region Andamento (controle segmentado) */
.andamentos {
    @apply flex gap-0.5 rounded-full border border-borda bg-superficie-1 p-0.5;
}
.andamento {
    @apply transicao h-7 rounded-full px-3 text-legenda font-semibold text-texto-2 hover:text-texto;
}
.andamento--ativo,
.andamento--ativo:hover {
    @apply bg-marca-escura text-white shadow-marca;
}
/* #endregion */
</style>
