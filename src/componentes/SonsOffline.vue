<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { CircleCheck, Download, LoaderCircle } from 'lucide-vue-next'
import { audio } from '../compartilhado/audio'
import { TAMANHO_SONS, useSonsOffline } from '../compartilhado/sons-offline'

// #region Baixar os sons no aparelho, para tocar sem internet
const { estado, feitos, total, conferir, baixar } = useSonsOffline()
onMounted(conferir)
// Chegou tudo depois de uma falha sem rede: tenta o som de novo, para o aviso antigo sumir
watch(estado, (e) => e === 'prontos' && !audio.somDisponivel.value && void audio.iniciar())
const rotulo = computed(() =>
    estado.value === 'baixando' ? `Baixando ${feitos.value} de ${total.value}…` : `Baixar os sons (${TAMANHO_SONS})`,
)
// #endregion
</script>

<template>
    <div v-if="estado !== 'verificando' && estado !== 'sem-suporte'" class="sons-offline">
        <p class="sons-offline__titulo">Sem internet</p>
        <p v-if="estado === 'prontos'" class="sons-offline__pronto" role="status">
            <CircleCheck class="sons-offline__icone" aria-hidden="true" />
            Todos os sons estão neste aparelho
        </p>
        <button v-else type="button" class="sons-offline__botao" :disabled="estado === 'baixando'" @click="baixar">
            <LoaderCircle
                v-if="estado === 'baixando'"
                class="sons-offline__icone sons-offline__icone--gira"
                aria-hidden="true"
            />
            <Download v-else class="sons-offline__icone" aria-hidden="true" />
            {{ rotulo }}
        </button>
        <p v-if="estado === 'falhou'" class="sons-offline__aviso" role="alert">
            Não deu para baixar tudo. Verifique a conexão e tente de novo: o que já chegou fica guardado.
        </p>
        <p v-else-if="estado === 'faltam'" class="sons-offline__aviso">
            Por enquanto, sem internet só tocam os sons que você já usou.
        </p>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Seção no popover de Ajustes */
.sons-offline {
    @apply mt-1 flex flex-col gap-1 border-t border-borda pt-2;
}
.sons-offline__titulo {
    @apply px-2 pt-1 pb-1.5 text-sobretitulo text-texto-3 uppercase;
}
.sons-offline__botao {
    @apply transicao flex min-h-10 items-center gap-2 rounded-controle px-2.5 text-left text-legenda font-semibold text-texto-2 hover:bg-superficie-3 hover:text-texto;
}
.sons-offline__pronto {
    @apply flex items-center gap-2 px-2.5 py-1 text-legenda text-sucesso;
}
.sons-offline__aviso {
    @apply px-2.5 pb-1 text-legenda text-texto-3;
}
.sons-offline__icone {
    @apply size-4 shrink-0;
}
.sons-offline__icone--gira {
    @apply animate-spin motion-reduce:animate-none;
}
/* #endregion */
</style>
