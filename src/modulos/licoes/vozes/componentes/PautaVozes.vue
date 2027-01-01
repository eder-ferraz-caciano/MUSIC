<script setup lang="ts">
import { comportamentoDaRolagem } from '../../../../compartilhado/rolagem'
import { computed, ref, watch } from 'vue'
import type { NotaMelodia } from '../../../../compartilhado/melodias/melodias.tipos'
import { duracaoEmTempos } from '../../../../compartilhado/melodias/linha-do-tempo'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { noteName } from '../../../../compartilhado/teoria'

// #region Uma linha por voz; a largura de cada nota é a duração, e tudo fica alinhado no tempo
export interface LinhaPauta {
    nome: string
    notas: readonly NotaMelodia[]
    /** Voz da pessoa: destacada. */
    minha?: boolean
}
const props = withDefaults(
    defineProps<{ linhas: readonly LinhaPauta[]; indices: readonly number[]; nomear?: (midi: number) => string }>(),
    { nomear: (midi: number) => noteName(midi) },
)
const preferencias = usePreferencias()
// "Fá♯" precisa de mais espaço que "F♯"
const largura = computed(() => (preferencias.notacao === 'solfejo' ? '2.1rem' : '1.35rem'))
// Meio tempo = uma coluna
const colunas = computed(() => Math.max(...props.linhas.map((l) => duracaoEmTempos(l.notas))) * 2)
// #endregion

// #region Acompanha a nota que soa
const caixa = ref<HTMLElement | null>(null)
watch(
    () => props.indices,
    () => {
        const el = caixa.value
        if (!el) return
        const atual = el.querySelector<HTMLElement>('.pauta__nota--soando')
        const esquerda = atual ? atual.offsetLeft - el.clientWidth / 3 : 0
        el.scrollTo({ left: esquerda, behavior: comportamentoDaRolagem() })
    },
    { flush: 'post' },
)
// #endregion
</script>

<template>
    <div class="pauta">
        <div class="pauta__nomes">
            <span v-for="l in linhas" :key="l.nome" class="pauta__nome" :class="{ 'pauta__nome--minha': l.minha }">
                {{ l.nome }}
            </span>
        </div>
        <div ref="caixa" class="pauta__rolagem" tabindex="0" role="group" aria-label="Notas de cada voz">
            <ol
                v-for="(l, voz) in linhas"
                :key="l.nome"
                class="pauta__linha"
                :class="{ 'pauta__linha--minha': l.minha }"
                :aria-label="l.nome"
                :style="{ '--colunas': colunas, '--largura': largura }"
            >
                <li
                    v-for="(n, i) in l.notas"
                    :key="i"
                    class="pauta__nota"
                    :class="{ 'pauta__nota--soando': indices[voz] === i, 'pauta__nota--pausa': n.midi === null }"
                    :style="{ gridColumn: `span ${n.tempos * 2}` }"
                >
                    {{ n.midi === null ? '–' : preferencias.rotulo(nomear(n.midi)) }}
                </li>
            </ol>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Nomes fixos à esquerda, notas rolando à direita */
.pauta {
    @apply flex min-w-0 gap-2;
}
.pauta__nomes {
    @apply flex shrink-0 flex-col gap-1;
}
.pauta__nome {
    @apply flex h-10 items-center text-legenda font-semibold text-texto-2;
}
.pauta__nome--minha {
    @apply text-destaque;
}
.pauta__rolagem {
    @apply scrollbar-fina relative flex min-w-0 flex-1 flex-col gap-1 overflow-x-auto pb-2;
}
.pauta__linha {
    @apply grid;
    grid-template-columns: repeat(var(--colunas), var(--largura));
}
/* #endregion */

/* #region Nota: a que soa acende; a minha linha tem borda mais forte */
.pauta__nota {
    @apply mr-0.5 flex h-10 items-center justify-center rounded-[0.25rem] border border-borda bg-superficie-2 text-legenda font-semibold text-texto-2;
}
.pauta__linha--minha .pauta__nota {
    @apply border-destaque/50 text-texto;
}
.pauta__nota--pausa {
    @apply bg-transparent text-texto-3;
}
.pauta__nota--soando,
.pauta__linha--minha .pauta__nota--soando {
    @apply bg-destaque text-tinta;
}
/* #endregion */
</style>
