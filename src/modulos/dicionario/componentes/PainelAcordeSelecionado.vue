<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EtiquetaCategoria from '../../../componentes/EtiquetaCategoria.vue'
import { CATEGORY_META } from '../dados/acordes'
import { useEstadoDicionario } from '../dicionario.estado'

// #region Painel flutuante com detalhes do acorde selecionado
const { acordeSelecionado, tocarAcorde } = useEstadoDicionario()
// #endregion
</script>

<template>
    <transition
        enter-active-class="transition-all duration-200"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
    >
        <aside v-if="acordeSelecionado" class="painel-acorde" aria-label="Acorde selecionado">
            <div class="painel-acorde__corpo">
                <DiagramaAcorde :chord="acordeSelecionado" size="md" />
                <div class="painel-acorde__textos">
                    <EtiquetaCategoria
                        :rotulo="CATEGORY_META[acordeSelecionado.category].label"
                        :matiz="CATEGORY_META[acordeSelecionado.category].matiz"
                    />
                    <h3 class="painel-acorde__nome">{{ acordeSelecionado.fullName }}</h3>
                    <p class="painel-acorde__descricao">{{ acordeSelecionado.desc }}</p>
                    <p v-if="acordeSelecionado.tip" class="painel-acorde__dica">💡 {{ acordeSelecionado.tip }}</p>
                    <div class="painel-acorde__acoes">
                        <button type="button" class="botao-tocar" @click="tocarAcorde(acordeSelecionado)">
                            <Play fill="currentColor" class="botao-tocar__icone" aria-hidden="true" />
                            Tocar
                        </button>
                        <button type="button" class="botao-fechar" @click="acordeSelecionado = null">Fechar</button>
                    </div>
                </div>
            </div>
        </aside>
    </transition>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Caixa flutuante (rodapé no celular, canto direito no desktop) */
.painel-acorde {
    @apply fixed right-4 bottom-20 left-4 z-40 rounded-2xl border border-purple-500/40 bg-zinc-900 p-5 shadow-2xl shadow-purple-500/20 sm:right-8 sm:left-auto sm:w-96;
}
.painel-acorde__corpo {
    @apply flex items-start gap-4;
}
.painel-acorde__textos {
    @apply min-w-0 flex-1;
}
/* #endregion */

/* #region Textos */
.painel-acorde__nome {
    @apply mt-1 mb-1 text-lg leading-tight font-black text-zinc-100;
}
.painel-acorde__descricao {
    @apply text-xs leading-relaxed text-zinc-400;
}
.painel-acorde__dica {
    @apply mt-2 border-l-2 border-amber-500/60 pl-2 text-xs text-zinc-400 italic;
}
/* #endregion */

/* #region Ações */
.painel-acorde__acoes {
    @apply mt-3 flex gap-2;
}
.botao-tocar {
    @apply flex items-center gap-1.5 rounded-lg bg-purple-500 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-purple-400;
}
.botao-tocar__icone {
    @apply h-3 w-3;
}
.botao-fechar {
    @apply px-3 py-1.5 text-xs font-bold text-zinc-400 transition-colors hover:text-white;
}
/* #endregion */
</style>
