<script setup lang="ts">
import { navegarGrupoRadio } from '../../../compartilhado/navegacao-setas'
import { computed } from 'vue'
import { usarPopover } from '../../../compartilhado/popover'
import { ChevronDown, Play, SlidersHorizontal } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { RHYTHMS } from '../dados/ritmos'
import { OPCOES_TEMPO, useEstadoDicionario } from '../dicionario.estado'

// #region Estado compartilhado: ataque e andamento valem para as duas abas
const { ritmoId, andamento, ritmoAtual, previaRitmo, comoTocarAberto: aberto } = useEstadoDicionario()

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

/** Descrição do ataque ativo, mostrada abaixo da grade no celular. */
const descricaoAtiva = computed(() => ATAQUES.find((a) => a.id === ritmoId.value)?.descricao ?? '')
// #endregion

// #region Abre/fecha: Esc e clique fora fecham, foco volta a quem abriu
usarPopover(aberto)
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
            <!-- #region Estilo de ataque (área rolável) -->
            <div class="como-tocar__opcoes">
                <p id="como-tocar-ataque" class="como-tocar__rotulo">Estilo de ataque</p>
                <div class="ataques" role="radiogroup" aria-labelledby="como-tocar-ataque" @keydown="navegarGrupoRadio">
                    <button
                        v-for="a in ATAQUES"
                        :key="a.id"
                        type="button"
                        role="radio"
                        class="ataque"
                        :class="{ 'ataque--ativo': ritmoId === a.id }"
                        :aria-checked="ritmoId === a.id"
                        :tabindex="ritmoId === a.id ? 0 : -1"
                        @click="ritmoId = a.id"
                    >
                        <span class="ataque__nome">{{ a.nome }}</span>
                        <span class="ataque__descricao">{{ a.descricao }}</span>
                    </button>
                </div>
                <p class="como-tocar__descricao-ativa">{{ descricaoAtiva }}</p>
            </div>
            <!-- #endregion -->

            <!-- #region Andamento + exemplo (rodapé sempre visível) -->
            <div class="como-tocar__fixo">
                <p id="como-tocar-andamento" class="como-tocar__rotulo">Andamento</p>
                <div class="como-tocar__rodape">
                    <div
                        class="andamentos"
                        role="radiogroup"
                        aria-labelledby="como-tocar-andamento"
                        @keydown="navegarGrupoRadio"
                    >
                        <button
                            v-for="t in OPCOES_TEMPO"
                            :key="t.valor"
                            type="button"
                            role="radio"
                            class="andamento"
                            :class="{ 'andamento--ativo': andamento === t.valor }"
                            :aria-checked="andamento === t.valor"
                            :tabindex="andamento === t.valor ? 0 : -1"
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
    @apply transicao flex h-10 items-center gap-2 rounded-full border border-borda bg-superficie-1 px-3.5 text-legenda font-semibold text-texto-2 hover:border-borda-forte hover:text-texto;
}
.como-tocar__gatilho--aberto,
.como-tocar__gatilho--aberto:hover {
    @apply border-marca/60 bg-marca/15 text-marca-clara;
}
.como-tocar__icone {
    @apply h-3.5 w-3.5;
}
/* #endregion */

/* #region Painel: fixo sob o menu em qualquer largura, para caber inteiro na tela */
.como-tocar__painel {
    @apply fixed inset-x-3 top-16 z-50 mx-auto flex max-w-[26rem] max-h-[calc(100dvh-9rem)] flex-col overflow-hidden rounded-painel border border-borda-forte bg-superficie-2 p-4 shadow-elevada;
}
.como-tocar__opcoes {
    @apply flex min-h-0 flex-col gap-2 overflow-y-auto;
}
/* Rodapé fixo: andamento e exemplo nunca saem da vista */
.como-tocar__fixo {
    @apply mt-2 flex shrink-0 flex-col gap-2 border-t border-borda pt-3;
}
.como-tocar__descricao-ativa {
    @apply text-legenda text-texto-2 sm:hidden;
}
.como-tocar__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.como-tocar__rodape {
    @apply flex flex-wrap items-center justify-between gap-2;
}
/* #endregion */

/* #region Opções de ataque (celular: só o nome; desktop: nome + descrição) */
.ataques {
    @apply grid grid-cols-2 gap-1.5;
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
    @apply hidden text-legenda text-texto-3 sm:block;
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
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    /* O painel inteiro rola: as opções não somem entre o título e o rodapé */
    .como-tocar__painel {
        @apply overflow-y-auto;
    }
    .como-tocar__opcoes {
        @apply shrink-0 overflow-visible;
    }
    .ataques {
        @apply grid-cols-1;
    }
    .andamentos {
        @apply flex-wrap rounded-controle;
    }
}
/* #endregion */
</style>
