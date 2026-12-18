<script setup lang="ts">
import { CheckCircle, Circle, PlayCircle } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'

// #region Cartão de um módulo da trilha: número, situação e uma única ação
export type Situacao = 'concluido' | 'proximo' | 'pendente'

defineProps<{ numero: string; titulo: string; descricao: string; situacao: Situacao }>()
defineEmits<{ abrir: [] }>()

const ROTULO_SITUACAO: Record<Situacao, string> = {
    concluido: 'Concluído',
    proximo: 'Próximo',
    pendente: 'Não iniciado',
}

const ROTULO_ACAO: Record<Situacao, string> = {
    concluido: 'Revisar',
    proximo: 'Começar',
    pendente: 'Iniciar',
}
// #endregion
</script>

<template>
    <Cartao tag="article" variante="interativo">
        <div class="modulo__topo">
            <span class="modulo__numero" aria-hidden="true">{{ numero }}</span>
            <span class="modulo__situacao" :class="`modulo__situacao--${situacao}`">
                <CheckCircle v-if="situacao === 'concluido'" class="modulo__icone" aria-hidden="true" />
                <Circle v-else class="modulo__icone" aria-hidden="true" />
                {{ ROTULO_SITUACAO[situacao] }}
            </span>
        </div>
        <div class="modulo__textos">
            <h2 class="modulo__titulo">{{ titulo }}</h2>
            <p class="modulo__descricao">{{ descricao }}</p>
        </div>
        <Botao
            class="modulo__acao"
            :variante="situacao === 'proximo' ? 'primario' : 'secundario'"
            :aria-label="`${ROTULO_ACAO[situacao]} ${titulo}`"
            @click="$emit('abrir')"
        >
            <PlayCircle aria-hidden="true" />
            {{ ROTULO_ACAO[situacao] }}
        </Botao>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Topo, textos e ação */
.modulo__topo {
    @apply flex items-center justify-between gap-3;
}
.modulo__numero {
    @apply font-mono text-subtitulo text-marca-clara;
}
.modulo__situacao {
    @apply inline-flex items-center gap-1.5 rounded-full border border-borda px-2.5 py-1 text-legenda font-medium text-texto-3;
}
.modulo__situacao--concluido {
    @apply border-sucesso/30 bg-sucesso/10 text-sucesso;
}
.modulo__situacao--proximo {
    @apply border-marca/40 bg-marca/10 text-marca-clara;
}
.modulo__icone {
    @apply h-3.5 w-3.5;
}
.modulo__textos {
    @apply flex flex-1 flex-col gap-1;
}
.modulo__titulo {
    @apply text-titulo text-texto;
}
.modulo__descricao {
    @apply text-corpo text-texto-2;
}
.modulo__acao {
    @apply self-start;
}
/* #endregion */
</style>
