<script setup lang="ts">
import { computed } from 'vue'
import { Play } from 'lucide-vue-next'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import Botao from '../../../../componentes/Botao.vue'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import type { Matiz } from '../../../../compartilhado/tema/matizes'
import LegendaNotas from '../../componentes/LegendaNotas.vue'
import type { FretPosition } from '../../../../compartilhado/teoria'
import type { ChordDef } from '../acordes.dados'

const { notar } = usePreferencias()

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

/** Legenda das funções das notas (mesmos matizes dos dados). */
const LEGENDA: { rotulo: string; matiz: Matiz }[] = [
    { rotulo: 'Tônica', matiz: 'indigo' },
    { rotulo: 'Terça', matiz: 'sky' },
    { rotulo: 'Quinta', matiz: 'zinc' },
    { rotulo: 'Sétima', matiz: 'amber' },
]

// #endregion
</script>

<template>
    <Cartao :titulo="notar(definicao.name)" :subtitulo="definicao.desc" class="painel-shape">
        <!-- #region Seletor de shapes -->
        <div class="seletor-shapes">
            <p id="rotulo-shapes-acorde" class="seletor-shapes__rotulo">
                Formas no braço · {{ definicao.shapes.length }} posições
            </p>
            <div class="seletor-shapes__lista" role="group" aria-labelledby="rotulo-shapes-acorde">
                <Botao
                    v-for="(shape, i) in definicao.shapes"
                    :key="i"
                    tamanho="sm"
                    forma="pilula"
                    :ativo="indiceShape === i"
                    :aria-pressed="indiceShape === i"
                    @click="indiceShape = i"
                >
                    {{ notar(shape.name) }}
                </Botao>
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
            <Botao variante="primario" @click="$emit('tocar')">
                <Play fill="currentColor" aria-hidden="true" />
                Ouvir e Ver
            </Botao>
        </div>
        <!-- #endregion -->

        <!-- #region Braço -->
        <template v-if="shapeAtivo">
            <p class="painel-shape__descricao-shape">{{ shapeAtivo.desc }}</p>
            <BracoGuitarra
                :active-notes="shapeAtivo.notes"
                :nome-da-casa="definicao.nomeDaCasa"
                :frets="casasVisiveis"
                :playing-note="notaTocando"
                :interactive-notes="true"
            />
        </template>
        <LegendaNotas :itens="LEGENDA" dica="Toque em qualquer casa para ouvir a nota individualmente." />
        <!-- #endregion -->
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Painel */
.painel-shape {
    @apply min-w-0;
}
.painel-shape__descricao-shape {
    @apply text-legenda text-texto-3;
}
/* #endregion */

/* #region Seletor de shapes */
.seletor-shapes {
    @apply flex flex-col gap-2;
}
.seletor-shapes__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-shapes__lista {
    @apply flex flex-wrap gap-2;
}
/* #endregion */

/* #region Controles */
.controles {
    @apply flex flex-wrap items-end gap-3;
}
.controle-velocidade {
    @apply flex max-w-full min-w-0 flex-col gap-1.5;
}
.controle-velocidade__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.controle-velocidade__seletor {
    @apply transicao h-10 max-w-full min-w-0 cursor-pointer rounded-controle border border-borda bg-superficie-2 px-3 text-sm font-semibold text-texto hover:border-borda-forte focus:border-marca focus:outline-none;
}
/* #endregion */
</style>
