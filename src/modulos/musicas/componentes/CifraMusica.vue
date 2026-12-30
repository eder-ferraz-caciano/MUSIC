<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { comportamentoDaRolagem } from '../../../compartilhado/rolagem'
import { rolagemDaCaixa } from '../useSeguirCompasso'
import type { TrechoLoop } from '../musicas.player'
import type { CompassoPlano, Musica } from '../musicas.tipos'

// #region Cifra com letra; compasso atual destacado e sempre visível
const props = defineProps<{
    musica: Musica
    plano: readonly CompassoPlano[]
    indiceAtual: number
    loop: TrechoLoop | null
    /** Falso quando o aluno rolou à mão: a caixa não volta sozinha. */
    seguir: boolean
}>()
const emit = defineEmits<{ escolher: [indice: number] }>()
const preferencias = usePreferencias()
const caixa = ref<HTMLElement | null>(null)

/** Índice global do primeiro compasso de cada linha (para o v-for). */
const inicioDaLinha = (secao: number, linha: number) =>
    props.plano.find((c) => c.secao === secao && c.linha === linha)?.indice ?? 0

const noLoop = (i: number) => !!props.loop && i >= props.loop.inicio && i <= props.loop.fim

// Rola a caixa da cifra (a página é com useSeguirCompasso), suave se permitido
watch(
    () => props.indiceAtual,
    async (i) => {
        await nextTick()
        const el = caixa.value?.querySelector<HTMLElement>(`[data-indice="${i}"]`)
        if (!el || !caixa.value || !props.seguir) return
        caixa.value.scrollTo({
            top: rolagemDaCaixa(el.offsetTop, caixa.value.clientHeight, caixa.value.scrollHeight),
            behavior: comportamentoDaRolagem(),
        })
    },
)
// #endregion
</script>

<template>
    <div ref="caixa" class="cifra">
        <section v-for="(s, si) in musica.secoes" :key="s.nome" class="cifra__secao">
            <h2 class="cifra__titulo">{{ s.nome }}</h2>
            <div v-for="(ln, li) in s.linhas" :key="li" class="cifra__linha">
                <button
                    v-for="(cp, ci) in ln.compassos"
                    :key="ci"
                    type="button"
                    class="compasso"
                    :class="{
                        'compasso--atual': inicioDaLinha(si, li) + ci === indiceAtual,
                        'compasso--loop': noLoop(inicioDaLinha(si, li) + ci),
                    }"
                    :data-indice="inicioDaLinha(si, li) + ci"
                    :aria-current="inicioDaLinha(si, li) + ci === indiceAtual ? 'step' : undefined"
                    :aria-label="`Compasso ${inicioDaLinha(si, li) + ci + 1}: ${preferencias.rotulo(cp.acorde)}${cp.letra ? `, ${cp.letra}` : ''}`"
                    @click="emit('escolher', inicioDaLinha(si, li) + ci)"
                >
                    <span class="compasso__acorde">{{ preferencias.rotulo(cp.acorde) }}</span>
                    <span class="compasso__letra">{{ cp.letra ?? '—' }}</span>
                </button>
            </div>
        </section>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Caixa rolável da cifra */
.cifra {
    @apply scrollbar-fina relative flex max-h-[45vh] flex-col gap-5 overflow-y-auto rounded-cartao border border-borda bg-superficie-1 p-3 sm:max-h-[60vh] sm:p-5;
}
.cifra__titulo {
    @apply mb-2 text-sobretitulo text-texto-3 uppercase tracking-wider;
}
.cifra__linha {
    @apply mb-2 grid grid-cols-2 gap-1 sm:grid-cols-4;
}
/* #endregion */

/* #region Compasso: acorde acima da letra */
.compasso {
    @apply transicao flex cursor-pointer flex-col items-start gap-0.5 rounded-controle border border-transparent px-2 py-1.5 text-left hover:bg-superficie-2;
}
.compasso--loop {
    @apply border-dashed border-borda-forte;
}
.compasso--atual {
    @apply border-destaque bg-superficie-3;
}
.compasso__acorde {
    @apply text-sm font-bold text-marca-clara;
}
.compasso--atual .compasso__acorde {
    @apply text-destaque;
}
.compasso__letra {
    @apply text-corpo text-texto-2;
}
/* Letra muito ampliada no celular */
@media (width < 19rem) {
    .cifra__linha {
        @apply grid-cols-1;
    }
}
/* #endregion */
</style>
