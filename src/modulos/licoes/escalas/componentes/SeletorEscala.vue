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
        <h3 class="seletor-escala__titulo">Escolha a Escala</h3>
        <div class="seletor-escala__lista" role="group" aria-label="Escala">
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

/* #region Caixa do seletor de escala */
.seletor-escala {
    @apply mb-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-4;
}
.seletor-escala__titulo {
    @apply mb-3 text-xs font-bold tracking-wider text-zinc-500 uppercase;
}
.seletor-escala__lista {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>
