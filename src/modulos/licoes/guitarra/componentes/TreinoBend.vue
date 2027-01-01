<script setup lang="ts">
import { computed, ref } from 'vue'
import { Mic, MicOff, Volume2 } from 'lucide-vue-next'
import Botao from '../../../../componentes/Botao.vue'
import { audio } from '../../../../compartilhado/audio'
import { erroDoMicrofone } from '../../../../compartilhado/microfone'
import { midiToNote } from '../../../../compartilhado/teoria'
import { useAfinador } from '../../../../compartilhado/useAfinador'
import { EXERCICIOS_BEND, lerBend, midiAlvo } from '../guitarra.bend'

// #region Treinador de bend: o microfone mostra quanto a nota subiu até o alvo
const { estado, leitura, iniciar, parar } = useAfinador()
const escolhido = ref(EXERCICIOS_BEND[0]!)
const bend = computed(() => (leitura.value ? lerBend(leitura.value.frequencia, escolhido.value) : null))
// Escala vai até 110% do bend: o alvo fica em 100/1.1 da barra
const largura = computed(() => `${Math.min(100, ((bend.value?.progresso ?? 0) * 100) / 1.1)}%`)
const TEXTO = { falta: 'Suba mais', 'no-alvo': 'No alvo!', passou: 'Passou do alvo' } as const
const ouvirAlvo = () => audio.tocarNota(midiToNote(midiAlvo(escolhido.value)))
const erro = computed(() => erroDoMicrofone(estado.value))
const alternar = () => (estado.value === 'ouvindo' ? parar() : void iniciar())
// #endregion
</script>

<template>
    <div class="bend">
        <div class="bend__opcoes" role="group" aria-label="Exercício de bend">
            <button
                v-for="e in EXERCICIOS_BEND"
                :key="e.id"
                type="button"
                class="bend__opcao"
                :aria-pressed="e.id === escolhido.id"
                @click="escolhido = e"
            >
                {{ e.rotulo }}
            </button>
        </div>

        <!-- #region Medidor: da nota pressionada (0) até o alvo (marca) -->
        <div
            class="bend__medidor"
            role="meter"
            :aria-valuenow="Math.round(Math.min(1, Math.max(0, bend?.progresso ?? 0)) * 100)"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Altura do bend"
        >
            <span class="bend__barra" :class="bend && `bend__barra--${bend.estado}`" :style="{ width: largura }" />
            <span class="bend__alvo" aria-hidden="true" />
        </div>
        <p class="bend__leitura" aria-live="polite">
            <template v-if="bend"
                >{{ TEXTO[bend.estado] }} · {{ bend.centsDoAlvo > 0 ? '+' : '' }}{{ bend.centsDoAlvo }} cents</template
            >
            <template v-else-if="estado === 'ouvindo'">Toque a nota da casa e empurre a corda</template>
            <template v-else>Ligue o microfone para medir o bend</template>
        </p>
        <!-- #endregion -->

        <div class="bend__acoes">
            <Botao variante="secundario" @click="ouvirAlvo"><Volume2 aria-hidden="true" />Ouvir o alvo</Botao>
            <Botao @click="alternar">
                <component :is="estado === 'ouvindo' ? MicOff : Mic" aria-hidden="true" />
                {{ estado === 'ouvindo' ? 'Desligar microfone' : 'Medir pelo microfone' }}
            </Botao>
        </div>
        <p v-if="erro" class="bend__aviso" role="alert">{{ erro.titulo }}: {{ erro.texto }}</p>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Opções de exercício */
.bend {
    @apply flex flex-col gap-4;
}
.bend__opcoes {
    @apply flex flex-wrap gap-2;
}
.bend__opcao {
    @apply alvo-toque rounded-full border border-borda-forte px-3 text-sm text-texto-2 aria-pressed:border-marca aria-pressed:text-marca-clara;
}
/* #endregion */

/* #region Medidor horizontal com a marca do alvo em 100% */
.bend__medidor {
    @apply relative h-6 overflow-visible rounded-full bg-superficie-3;
}
.bend__barra {
    @apply block h-full max-w-full rounded-full bg-destaque transition-[width] duration-100;
}
.bend__barra--no-alvo {
    @apply bg-sucesso;
}
.bend__barra--passou {
    @apply bg-erro;
}
.bend__alvo {
    @apply absolute -top-1 -bottom-1 left-[calc(100%/1.1)] w-0.5 bg-texto;
}
.bend__leitura {
    @apply font-mono text-lg text-texto;
}
.bend__acoes {
    @apply flex flex-wrap gap-2;
}
.bend__aviso {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
