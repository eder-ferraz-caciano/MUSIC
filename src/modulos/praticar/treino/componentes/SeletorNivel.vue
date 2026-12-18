<script setup lang="ts">
// #region Escolha do nível de dificuldade
import Botao from '../../../../componentes/Botao.vue'
import { NIVEIS, type Nivel } from '../../../../compartilhado/treino/perguntas'

const nivel = defineModel<Nivel>({ required: true })
// #endregion
</script>

<template>
    <div class="seletor-nivel" role="group" aria-label="Dificuldade">
        <Botao
            v-for="n in NIVEIS"
            :key="n.id"
            tamanho="sm"
            forma="pilula"
            :ativo="nivel === n.id"
            :aria-pressed="nivel === n.id"
            @click="nivel = n.id"
        >
            {{ n.rotulo }}
        </Botao>
    </div>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Linha de botões que quebra no celular */
.seletor-nivel {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
