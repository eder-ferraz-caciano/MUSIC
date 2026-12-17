<script setup lang="ts">
import { CheckCircle } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'

// #region Propriedades e eventos

/** Área de conclusão única ao fim de cada lição (cartão em destaque + botão primário). */
withDefaults(defineProps<{ rotulo?: string }>(), { rotulo: 'Concluir Módulo' })
defineEmits<{ concluir: [] }>()

// #endregion
</script>

<template>
    <Cartao variante="destaque">
        <div class="conclusao-licao">
            <div class="conclusao-licao__textos">
                <p class="conclusao-licao__titulo">Pronto para avançar?</p>
                <p class="conclusao-licao__texto">Marque a lição como concluída e volte ao painel.</p>
            </div>
            <Botao variante="primario" @click="$emit('concluir')">
                <CheckCircle aria-hidden="true" />
                {{ rotulo }}
            </Botao>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Conclusão: texto à esquerda, botão à direita (empilha no celular) */
.conclusao-licao {
    @apply flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between;
}
.conclusao-licao__textos {
    @apply flex flex-col gap-1;
}
.conclusao-licao__titulo {
    @apply text-subtitulo text-texto;
}
.conclusao-licao__texto {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>
