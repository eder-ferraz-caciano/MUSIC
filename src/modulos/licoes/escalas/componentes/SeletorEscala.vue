<script setup lang="ts">
import BotaoMatiz from '../../../../componentes/BotaoMatiz.vue'
import { scaleTemplateKeys, type ScaleDef } from '../escalas.dados'

// #region Entradas: escalas do tom atual e chave escolhida (v-model)
const chaveEscala = defineModel<string>({ required: true })
defineProps<{ escalas: Record<string, ScaleDef> }>()
// #endregion
</script>

<template>
    <!-- #region Botões de tipo de escala -->
    <div class="seletor-escala">
        <p id="rotulo-seletor-escala" class="seletor-escala__rotulo">Escala</p>
        <div class="seletor-escala__lista" role="group" aria-labelledby="rotulo-seletor-escala">
            <BotaoMatiz
                v-for="chave in scaleTemplateKeys"
                :key="chave"
                :matiz="escalas[chave]!.matiz"
                :ativo="chaveEscala === chave"
                @click="chaveEscala = chave"
            >
                {{ escalas[chave]?.name }}
            </BotaoMatiz>
        </div>
    </div>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Grupo de escalas */
.seletor-escala {
    @apply flex flex-col gap-2;
}
.seletor-escala__rotulo {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.seletor-escala__lista {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
