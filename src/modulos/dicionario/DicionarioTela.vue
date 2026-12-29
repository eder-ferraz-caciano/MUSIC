<script setup lang="ts">
import { ref, watch } from 'vue'
import { BookOpen, ListMusic, ListPlus } from 'lucide-vue-next'
import Abas from '../../componentes/Abas.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Pagina from '../../componentes/Pagina.vue'
import AbaAcordes from './componentes/AbaAcordes.vue'
import AbaMinhaProgressao from './componentes/AbaMinhaProgressao.vue'
import AbaProgressoes from './componentes/AbaProgressoes.vue'
import ComoTocar from './componentes/ComoTocar.vue'
import { proverEstadoDicionario } from './dicionario.estado'
import type { Aba } from './dicionario.tipos'

// #region Estado da tela: aba ativa e estado compartilhado com os filhos
const aba = ref<Aba>('acordes')
const { parar } = proverEstadoDicionario()

const ABAS = [
    { id: 'acordes', rotulo: 'Acordes', icone: BookOpen },
    { id: 'progressoes', rotulo: 'Progressões', icone: ListMusic },
    { id: 'minha', rotulo: 'Minha', icone: ListPlus },
] as const

/** Trocar de aba interrompe a reprodução em andamento. */
watch(aba, parar)
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina
            sobretitulo="Referência"
            titulo="Dicionário"
            descricao="Toque um acorde para ouvir, ou uma progressão inteira na levada e no andamento que você quiser."
        >
            <template #acoes>
                <ComoTocar v-if="aba === 'acordes'" />
                <Abas v-model="aba" :itens="ABAS" rotulo-grupo="Seções do dicionário" />
            </template>
        </CabecalhoPagina>

        <AbaAcordes v-if="aba === 'acordes'" />
        <AbaProgressoes v-else-if="aba === 'progressoes'" />
        <AbaMinhaProgressao v-else />
    </Pagina>
</template>
