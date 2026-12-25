<script setup lang="ts">
import IlustracaoTecnicaFig from '../../../componentes/IlustracaoTecnica.vue'
import type { IlustracaoTecnica } from '../trilha.dados'
import { Gauge, Check } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'

// #region Passo de leitura (e de afinar, com atalho ao afinador)
const emit = defineEmits<{ concluir: [] }>()
// A conquista "Afinou o violão" vem do próprio afinador, não deste botão
defineProps<{ texto: string[]; afinar?: boolean; ilustracao?: IlustracaoTecnica }>()
const concluir = () => emit('concluir')
// #endregion
</script>

<template>
    <div class="passo-leitura">
        <IlustracaoTecnicaFig v-if="ilustracao" :tipo="ilustracao" />
        <ul class="passo-leitura__lista">
            <li v-for="(t, i) in texto" :key="i" class="passo-leitura__item">{{ t }}</li>
        </ul>
        <div class="passo-leitura__acoes">
            <RouterLink v-if="afinar" to="/praticar/afinador" class="passo-leitura__link">
                <Gauge aria-hidden="true" class="passo-leitura__icone" />
                Abrir o afinador
            </RouterLink>
            <Botao variante="primario" @click="concluir">
                <Check aria-hidden="true" />
                {{ afinar ? 'Já afinei' : 'Entendi' }}
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Lista de dicas e ações */
.passo-leitura {
    @apply flex flex-col gap-4;
}
.passo-leitura__lista {
    @apply flex list-disc flex-col gap-2 pl-5 text-texto-2;
}
.passo-leitura__item {
    @apply text-corpo;
}
.passo-leitura__acoes {
    @apply flex flex-wrap items-center gap-3;
}
.passo-leitura__link {
    @apply transicao alvo-toque gap-2 rounded-controle border border-borda bg-superficie-2 px-4 text-sm font-semibold text-texto hover:border-borda-forte;
}
.passo-leitura__icone {
    @apply h-4 w-4;
}
/* #endregion */
</style>
