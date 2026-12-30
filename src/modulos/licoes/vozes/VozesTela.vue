<script setup lang="ts">
import { computed, onUnmounted, type Component } from 'vue'
import { aulaPorId } from '../../../compartilhado/aprendizados/aprendizados'
import { audio } from '../../../compartilhado/audio'
import { useTimbreDaTela } from '../../../compartilhado/timbre'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Pagina from '../../../componentes/Pagina.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import FechamentoAula from '../componentes/FechamentoAula.vue'
import NavegacaoAulas from '../componentes/NavegacaoAulas.vue'
import NavegacaoLicoes from '../componentes/NavegacaoLicoes.vue'
import NotaCifras from '../componentes/NotaCifras.vue'
import AulaAfinacao from './componentes/AulaAfinacao.vue'
import AulaAquecimento from './componentes/AulaAquecimento.vue'
import AulaCoral from './componentes/AulaCoral.vue'
import AulaExtensao from './componentes/AulaExtensao.vue'
import AulaRespiracao from './componentes/AulaRespiracao.vue'
import AulaSegundaVoz from './componentes/AulaSegundaVoz.vue'

// #region Curso de vozes: a aula vem do endereço (/licoes/vozes/coral)
const props = defineProps<{ aula?: string }>()
const AULAS: Record<string, Component> = {
    respiracao: AulaRespiracao,
    afinacao: AulaAfinacao,
    extensao: AulaExtensao,
    aquecimento: AulaAquecimento,
    coral: AulaCoral,
    'segunda-voz': AulaSegundaVoz,
}
const atual = computed(() => aulaPorId('vozes', props.aula))
// Piano dá a nota nesta tela; ao sair, volta o som do aluno
useTimbreDaTela('piano')
onUnmounted(() => audio.silenciar())
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Vozes" :titulo="atual.titulo" :descricao="atual.resumo" />
        <NavegacaoLicoes />
        <NavegacaoAulas curso="vozes" :atual="atual.id" />
        <!-- A respiração é em silêncio: sem som para escolher -->
        <SeletorTimbre v-if="atual.id !== 'respiracao'" />
        <NotaCifras v-if="atual.id !== 'respiracao'" />
        <component :is="AULAS[atual.id]" :key="atual.id" />
        <p class="vozes__cuidado">
            Cantar não deve doer. Se arder ou a voz falhar, pare e beba água. Rouquidão por mais de duas semanas pede
            consulta com otorrino ou fonoaudiólogo.
        </p>
        <FechamentoAula curso="vozes" :aula="atual.id" />
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cuidado com a voz, em todas as aulas */
.vozes__cuidado {
    @apply max-w-prose text-legenda text-texto-2;
}
/* #endregion */
</style>
