<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'
import { trazerParaVista } from '../../../compartilhado/rolagem'
import { contar } from '../../../compartilhado/texto'
import Cartao from '../../../componentes/Cartao.vue'
import Botao from '../../../componentes/Botao.vue'
import { TOLERANCIA_MS, TOQUES_CALIBRAGEM } from './ritmo'
import { useTreinoRitmo } from './useTreinoRitmo'

// #region Cartão do treino de ritmo (fica na tela do metrônomo)
// `embutido` tira a moldura de cartão (na trilha, o passo já é o cartão)
defineProps<{ embutido?: boolean }>()
const emit = defineEmits<{ medido: [percentual: number] }>()
const r = useTreinoRitmo()
watch(r.medido, (v) => v !== null && emit('medido', v))

// O pad recebe o foco ao começar: espaço e Enter já contam como toque
const pad = useTemplateRef('pad')
// Quem ainda está batendo quando o treino acaba não mexe no metrônomo sem querer
const FOLGA_FIM_MS = 1500
let fimEm = 0
function segurarToque(e: KeyboardEvent) {
    if (performance.now() - fimEm > FOLGA_FIM_MS) return
    e.preventDefault()
    e.stopPropagation()
}
const resultado = useTemplateRef('resultado')
const acoes = useTemplateRef('acoes')
// Área de toque, placar e botão de parar juntos na tela, fora do menu do celular
const mostrarTreino = () => pad.value && acoes.value && trazerParaVista(pad.value, acoes.value)
watch(r.fase, async (fase, antes) => {
    // Só leva o foco quem estava no treino (parar o metrônomo mantém o foco no botão dele)
    const noTreino = !!pad.value?.parentElement?.contains(document.activeElement)
    if (fase === 'parado') fimEm = performance.now()
    await nextTick()
    if (fase !== 'parado') {
        pad.value?.focus({ preventScroll: true })
        mostrarTreino()
    } else if (antes && noTreino) resultado.value?.focus({ preventScroll: true })
})
function tocarNoPad(e: PointerEvent | KeyboardEvent) {
    // Tecla segurada não vira vários toques
    if (e instanceof KeyboardEvent && e.repeat) return
    pad.value?.focus()
    r.tocar()
}
const ROTULO = { 'no-tempo': 'No tempo', adiantado: 'Adiantado', atrasado: 'Atrasado' } as const
// #endregion
</script>

<template>
    <component
        :is="embutido ? 'div' : Cartao"
        v-bind="embutido ? { class: 'ritmo ritmo--embutido' } : { titulo: 'Treino de ritmo', class: 'ritmo' }"
    >
        <p class="ritmo__texto">
            Toque junto com o clique. Antes, calibre: o fone ou a caixa de som atrasa o áudio, e o Music desconta esse
            atraso para julgar só você (até {{ TOLERANCIA_MS }} milésimos de segundo de diferença contam como certo).
        </p>
        <!-- #region Área de toque: clique, toque na tela ou tecla -->
        <button
            v-if="r.fase.value !== 'parado'"
            ref="pad"
            type="button"
            class="ritmo__pad"
            :class="r.ultimo.value && `ritmo__pad--${r.ultimo.value}`"
            @pointerdown.prevent="tocarNoPad"
            @keydown.space.enter.prevent="tocarNoPad"
        >
            <template v-if="r.fase.value === 'calibrando'">
                Toque junto com o clique · {{ r.desviosCalibragem.value.length }}/{{ TOQUES_CALIBRAGEM }}
            </template>
            <template v-else>{{ r.ultimo.value ? ROTULO[r.ultimo.value] : 'Toque no tempo' }}</template>
        </button>
        <!-- #endregion -->

        <!-- Resultado: recebe o foco no fim do treino; um toque a mais logo depois não liga nada -->
        <div
            ref="resultado"
            class="ritmo__resultado"
            tabindex="-1"
            role="status"
            :aria-live="r.fase.value === 'parado' ? 'polite' : 'off'"
            @keydown.space="segurarToque"
        >
            <p class="ritmo__latencia">
                {{
                    r.latencia.value === null
                        ? 'Atraso do som ainda não calibrado'
                        : `Atraso do som neste aparelho: ${r.latencia.value} ms`
                }}
            </p>
            <p v-if="r.falhouCalibragem.value" class="ritmo__aviso">
                Os toques variaram demais para medir. Tente de novo, acompanhando o clique com calma.
            </p>
            <!-- Desde o começo do treino: se surgisse no primeiro toque, empurraria a área de toque sob o dedo -->
            <p v-if="r.fase.value === 'treinando' || r.avaliacoes.value.length" class="ritmo__placar">
                {{
                    r.avaliacoes.value.length
                        ? `${r.percentual.value}% no tempo em ${contar(r.avaliacoes.value.length, 'toque', 'toques')}`
                        : 'Nenhum toque ainda'
                }}
            </p>
        </div>

        <div ref="acoes" class="ritmo__acoes">
            <Botao v-if="r.fase.value === 'calibrando'" variante="secundario" @click="r.parar">
                Cancelar calibragem
            </Botao>
            <Botao v-else variante="secundario" @click="r.comecar('calibrando')">Calibrar</Botao>
            <Botao v-if="r.fase.value !== 'treinando'" @click="r.comecar('treinando')">Treinar ritmo</Botao>
            <Botao v-else variante="secundario" @click="r.parar">Parar treino</Botao>
        </div>
    </component>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Versão embutida no passo da trilha */
.ritmo--embutido {
    @apply flex flex-col gap-3;
}
/* #endregion */

/* #region Textos */
.ritmo__resultado {
    @apply flex flex-col gap-2 rounded-controle;
}
.ritmo__texto {
    @apply max-w-2xl text-legenda text-texto-2;
}
.ritmo__latencia {
    @apply font-mono text-sm text-destaque;
}
.ritmo__aviso {
    @apply text-legenda text-erro;
}
.ritmo__placar {
    @apply font-display text-subtitulo font-black text-texto;
}
/* #endregion */

/* #region Pad grande de toque, colorido pelo último resultado */
.ritmo__pad {
    @apply transicao flex h-32 w-full touch-manipulation items-center justify-center rounded-cartao border-2 border-borda-forte bg-superficie-2 font-display text-xl font-black text-texto select-none active:scale-[0.99];
}
/* Celular deitado: área mais baixa, para o placar e o botão de parar caberem junto */
@media (height < 40rem) {
    .ritmo__pad {
        @apply h-20;
    }
}
.ritmo__pad--no-tempo {
    @apply border-sucesso text-sucesso;
}
.ritmo__pad--adiantado,
.ritmo__pad--atrasado {
    @apply border-destaque text-destaque;
}
.ritmo__acoes {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
