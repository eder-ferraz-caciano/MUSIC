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
import AulaAcordes from './componentes/AulaAcordes.vue'
import AulaDuasMaos from './componentes/AulaDuasMaos.vue'
import AulaEscalas from './componentes/AulaEscalas.vue'
import AulaMaos from './componentes/AulaMaos.vue'
import AulaMelodias from './componentes/AulaMelodias.vue'
import AulaTeclas from './componentes/AulaTeclas.vue'

// #region Curso de teclado: a aula vem do endereço (/licoes/teclado/acordes)
const props = defineProps<{ aula?: string }>()
const AULAS: Record<string, Component> = {
    teclas: AulaTeclas,
    maos: AulaMaos,
    melodias: AulaMelodias,
    acordes: AulaAcordes,
    'duas-maos': AulaDuasMaos,
    escalas: AulaEscalas,
}
const atual = computed(() => aulaPorId('teclado', props.aula))
// Piano só nesta tela; ao sair, volta o som do aluno
useTimbreDaTela('piano')
onUnmounted(() => audio.silenciar())
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Teclado" :titulo="atual.titulo" :descricao="atual.resumo" />
        <NavegacaoLicoes />
        <NavegacaoAulas curso="teclado" :atual="atual.id" />
        <SeletorTimbre />
        <NotaCifras />
        <component :is="AULAS[atual.id]" :key="atual.id" />
        <FechamentoAula curso="teclado" :aula="atual.id" />
    </Pagina>
</template>
