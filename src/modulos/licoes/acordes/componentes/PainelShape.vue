<script setup lang="ts">
import { computed } from 'vue'
import { Play } from 'lucide-vue-next'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import type { FretPosition } from '../../../../compartilhado/teoria'
import type { ChordDef } from '../acordes.dados'

// #region Propriedades, modelos e eventos

const props = defineProps<{ definicao: ChordDef; notaTocando: FretPosition | null }>()
const indiceShape = defineModel<number>('indiceShape', { required: true })
const velocidadeMs = defineModel<number>('velocidadeMs', { required: true })
defineEmits<{ tocar: [] }>()

/** Shape atualmente selecionado. */
const shapeAtivo = computed(() => props.definicao.shapes[indiceShape.value])

/** Casas exibidas: duas além da mais alta do shape, mínimo 12. */
const casasVisiveis = computed(() => {
    if (!shapeAtivo.value) return 15
    const maior = Math.max(...shapeAtivo.value.notes.map((n) => n.fret))
    return Math.max(maior + 2, 12)
})

// #endregion
</script>

<template>
    <div class="painel-shape">
        <div class="painel-shape__brilho" aria-hidden="true"></div>

        <div class="painel-shape__conteudo">
            <!-- #region Cabeçalho -->
            <h2 class="painel-shape__nome">{{ definicao.name }}</h2>
            <p class="painel-shape__descricao">{{ definicao.desc }}</p>
            <!-- #endregion -->

            <!-- #region Seletor de shapes -->
            <div class="seletor-shapes">
                <div class="seletor-shapes__cabecalho">
                    <span class="seletor-shapes__rotulo">Shapes no braço</span>
                    <span class="seletor-shapes__contagem">({{ definicao.shapes.length }} posições)</span>
                </div>
                <div class="seletor-shapes__lista" role="group" aria-label="Shapes no braço">
                    <button
                        v-for="(shape, i) in definicao.shapes"
                        :key="i"
                        type="button"
                        class="seletor-shapes__botao"
                        :class="{ 'seletor-shapes__botao--ativo': indiceShape === i }"
                        :aria-pressed="indiceShape === i"
                        @click="indiceShape = i"
                    >
                        {{ shape.name }}
                    </button>
                </div>
            </div>
            <!-- #endregion -->

            <!-- #region Controles de reprodução -->
            <div class="controles">
                <div class="controle-velocidade">
                    <label for="velocidade-acorde" class="controle-velocidade__rotulo">Velocidade</label>
                    <select id="velocidade-acorde" v-model="velocidadeMs" class="controle-velocidade__seletor">
                        <option :value="50">Rápido (Strum)</option>
                        <option :value="250">Normal</option>
                        <option :value="600">Lento (Didático)</option>
                    </select>
                </div>
                <button type="button" class="botao-ouvir" @click="$emit('tocar')">
                    <Play fill="currentColor" class="botao-ouvir__icone" aria-hidden="true" />
                    Ouvir e Ver
                </button>
            </div>
            <!-- #endregion -->

            <!-- #region Braço -->
            <template v-if="shapeAtivo">
                <p class="painel-shape__descricao-shape">{{ shapeAtivo.desc }}</p>
                <BracoGuitarra
                    :active-notes="shapeAtivo.notes"
                    :frets="casasVisiveis"
                    :playing-note="notaTocando"
                    :interactive-notes="true"
                />
            </template>
            <p class="painel-shape__legenda">
                🟣 Tônica (Raiz) | 🔵 Terça | ⚫ Quinta | 🟡 Sétima. Clique em qualquer casa para ouvir a nota
                individualmente!
            </p>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Painel */
.painel-shape {
    @apply relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 backdrop-blur-sm lg:col-span-3;
}
.painel-shape__brilho {
    @apply pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-amber-600/10 blur-[100px];
}
.painel-shape__conteudo {
    @apply relative z-10;
}
.painel-shape__nome {
    @apply mb-2 text-2xl font-black;
}
.painel-shape__descricao {
    @apply mb-4 border-l-2 border-amber-500 bg-zinc-950/30 py-1 pl-4 text-sm font-medium text-zinc-400;
}
.painel-shape__descricao-shape {
    @apply mb-4 text-xs text-zinc-500 italic;
}
.painel-shape__legenda {
    @apply mt-6 text-xs text-zinc-500;
}
/* #endregion */

/* #region Seletor de shapes */
.seletor-shapes {
    @apply mb-6;
}
.seletor-shapes__cabecalho {
    @apply mb-2 flex items-center gap-3;
}
.seletor-shapes__rotulo {
    @apply text-xs font-bold text-zinc-500 uppercase;
}
.seletor-shapes__contagem {
    @apply text-xs text-zinc-600;
}
.seletor-shapes__lista {
    @apply flex flex-wrap gap-2;
}
.seletor-shapes__botao {
    @apply rounded-xl bg-zinc-950 px-4 py-2 text-xs font-bold text-zinc-400 transition-all hover:text-white;
}
.seletor-shapes__botao--ativo,
.seletor-shapes__botao--ativo:hover {
    @apply bg-amber-500 text-black shadow-[0_0_12px_rgba(245,158,11,0.4)];
}
/* #endregion */

/* #region Controles */
.controles {
    @apply mb-6 flex flex-wrap items-center gap-3;
}
.controle-velocidade {
    @apply flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800/50 px-4 py-2;
}
.controle-velocidade__rotulo {
    @apply hidden text-xs font-bold text-zinc-400 uppercase sm:inline;
}
.controle-velocidade__seletor {
    @apply cursor-pointer bg-transparent text-sm font-bold text-amber-500 outline-none;
}
.botao-ouvir {
    @apply flex transform items-center gap-2 rounded-full bg-amber-500 px-6 py-2.5 text-sm font-bold text-yellow-950 shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-all hover:scale-105 hover:bg-amber-400;
}
.botao-ouvir__icone {
    @apply h-4 w-4;
}
/* #endregion */
</style>
