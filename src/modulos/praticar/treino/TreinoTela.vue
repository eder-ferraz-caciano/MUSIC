<script setup lang="ts">
// #region Tela de treino ativo: quiz no braço e treino de ouvido
import { ref } from 'vue'
import { Ear, Guitar } from 'lucide-vue-next'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Abas from '../../../componentes/Abas.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import NavegacaoPratica from '../componentes/NavegacaoPratica.vue'
import QuizBraco from './componentes/QuizBraco.vue'
import TreinoOuvido from './componentes/TreinoOuvido.vue'

type AbaTreino = 'braco' | 'ouvido'
const ABAS = [
    { id: 'braco', rotulo: 'Notas no braço', icone: Guitar },
    { id: 'ouvido', rotulo: 'Ouvido', icone: Ear },
] as const
// Notas no braço são das cordas: teclado e voz começam pelo ouvido
const aba = ref<AbaTreino>(usePreferencias().curso ? 'ouvido' : 'braco')
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Praticar" titulo="Treino" />
        <NavegacaoPratica />
        <Abas v-model="aba" :itens="ABAS" rotulo-grupo="Tipo de treino" />
        <SeletorTimbre />
        <QuizBraco v-if="aba === 'braco'" />
        <TreinoOuvido v-else />
    </Pagina>
</template>
