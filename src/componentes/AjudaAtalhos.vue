<script setup lang="ts">
// #region Diálogo de ajuda: lista os atalhos; Esc fecha e o foco fica preso
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { ATALHOS, ATALHOS_LOCAIS } from '../compartilhado/atalhos'

const aberto = defineModel<boolean>({ required: true })
const caixa = ref<HTMLElement | null>(null)
let focoAnterior: HTMLElement | null = null

const fechar = () => (aberto.value = false)

/** Esc fecha; Tab circula só dentro do diálogo. */
const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
        e.preventDefault()
        fechar()
        return
    }
    if (e.key !== 'Tab' || !caixa.value) return
    const focaveis = caixa.value.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')
    const primeiro = focaveis[0]
    const ultimo = focaveis[focaveis.length - 1]
    if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo?.focus()
    } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro?.focus()
    }
}

// Guarda e devolve o foco ao abrir/fechar
watch(aberto, async (v) => {
    if (v) {
        focoAnterior = document.activeElement as HTMLElement | null
        await nextTick()
        caixa.value?.querySelector<HTMLElement>('button')?.focus()
    } else focoAnterior?.focus()
})
onBeforeUnmount(() => (aberto.value = false))
// #endregion
</script>

<template>
    <div v-if="aberto" class="ajuda-atalhos" @click.self="fechar">
        <div
            ref="caixa"
            class="ajuda-atalhos__caixa"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ajuda-atalhos-titulo"
            @keydown="aoTeclar"
        >
            <!-- #region Cabeçalho -->
            <div class="ajuda-atalhos__topo">
                <h2 id="ajuda-atalhos-titulo" class="ajuda-atalhos__titulo">Atalhos de teclado</h2>
                <button type="button" class="ajuda-atalhos__fechar" aria-label="Fechar" @click="fechar">
                    <X class="ajuda-atalhos__icone" aria-hidden="true" />
                </button>
            </div>
            <!-- #endregion -->

            <!-- #region Lista -->
            <dl class="ajuda-atalhos__lista">
                <div v-for="a in [...ATALHOS, ...ATALHOS_LOCAIS]" :key="a.teclas" class="ajuda-atalhos__item">
                    <dt class="ajuda-atalhos__teclas">
                        <kbd v-for="t in a.teclas.split(' ')" :key="t" class="ajuda-atalhos__tecla">{{ t }}</kbd>
                    </dt>
                    <dd class="ajuda-atalhos__descricao">{{ a.descricao }}</dd>
                </div>
            </dl>
            <!-- #endregion -->
        </div>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Fundo escurecido e caixa central */
.ajuda-atalhos {
    @apply fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm;
}
.ajuda-atalhos__caixa {
    @apply flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-cartao border border-borda-forte bg-superficie-2 p-5 shadow-elevada;
}
.ajuda-atalhos__topo {
    @apply flex items-center justify-between;
}
.ajuda-atalhos__titulo {
    @apply text-subtitulo font-bold text-texto;
}
.ajuda-atalhos__fechar {
    @apply transicao flex size-9 items-center justify-center rounded-controle text-texto-2 hover:bg-superficie-3 hover:text-texto;
}
.ajuda-atalhos__icone {
    @apply size-4;
}
/* #endregion */

/* #region Linhas tecla → descrição */
.ajuda-atalhos__lista {
    @apply flex flex-col gap-2;
}
.ajuda-atalhos__item {
    @apply flex items-center gap-3;
}
.ajuda-atalhos__teclas {
    @apply flex w-24 shrink-0 gap-1;
}
.ajuda-atalhos__tecla {
    @apply min-w-7 rounded-md border border-borda-forte bg-superficie-3 px-1.5 py-0.5 text-center font-mono text-legenda text-texto;
}
.ajuda-atalhos__descricao {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
