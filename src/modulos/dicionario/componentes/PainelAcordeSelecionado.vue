<script setup lang="ts">
import { Lightbulb, Play } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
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
                    <p v-if="acordeSelecionado.tip" class="painel-acorde__dica">
                        <Lightbulb class="painel-acorde__dica-icone" aria-hidden="true" />
                        {{ acordeSelecionado.tip }}
                    </p>
                    <div class="painel-acorde__acoes">
                        <Botao variante="primario" tamanho="sm" @click="tocarAcorde(acordeSelecionado)">
                            <Play fill="currentColor" aria-hidden="true" />
                            Tocar
                        </Botao>
                        <Botao variante="fantasma" tamanho="sm" @click="acordeSelecionado = null">Fechar</Botao>
                    </div>
                </div>
            </div>
        </aside>
    </transition>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Caixa flutuante
   Celular: largura total acima da navegação inferior e do seletor de timbre (~40px).
   Desktop: canto inferior esquerdo, longe do seletor de timbre (direita). */
.painel-acorde {
    @apply fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom)+3.25rem)] left-4 z-40 max-h-[60vh] overflow-y-auto rounded-painel border border-borda-forte bg-superficie-2 p-4 shadow-elevada sm:p-5 md:right-auto md:bottom-6 md:left-6 md:w-96;
}
.painel-acorde__corpo {
    @apply flex items-start gap-4;
}
.painel-acorde__textos {
    @apply flex min-w-0 flex-1 flex-col items-start gap-1;
}
/* #endregion */

/* #region Textos */
.painel-acorde__nome {
    @apply mt-1 text-titulo text-texto;
}
.painel-acorde__descricao {
    @apply text-legenda text-texto-2;
}
.painel-acorde__dica {
    @apply mt-1 flex gap-1.5 border-l-2 border-marca/60 pl-2 text-legenda text-texto-2;
}
.painel-acorde__dica-icone {
    @apply mt-0.5 h-3.5 w-3.5 shrink-0 text-marca-clara;
}
/* #endregion */

/* #region Ações */
.painel-acorde__acoes {
    @apply mt-2 flex gap-2;
}
/* #endregion */
</style>
