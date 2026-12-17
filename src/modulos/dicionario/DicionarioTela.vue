<script setup lang="ts">
import { ref, watch } from 'vue'
import { BookOpen, ListMusic } from 'lucide-vue-next'
import Abas from '../../componentes/Abas.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Pagina from '../../componentes/Pagina.vue'
import AbaAcordes from './componentes/AbaAcordes.vue'
import AbaProgressoes from './componentes/AbaProgressoes.vue'
import BarraRitmo from './componentes/BarraRitmo.vue'
import { proverEstadoDicionario } from './dicionario.estado'
import type { Aba } from './dicionario.tipos'

// #region Estado da tela: aba ativa e estado compartilhado com os filhos
const aba = ref<Aba>('acordes')
const { parar } = proverEstadoDicionario()

const ABAS = [
    { id: 'acordes', rotulo: 'Acordes', icone: BookOpen },
    { id: 'progressoes', rotulo: 'Progressões', icone: ListMusic },
] as const

/** Trocar de aba interrompe a reprodução em andamento. */
watch(aba, parar)
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <template #barras>
            <BarraRitmo />
        </template>

        <CabecalhoPagina
            sobretitulo="Referência"
            titulo="Dicionário"
            descricao="Toque qualquer acorde ou progressão para ouvir. Escolha o ritmo e o andamento na barra acima."
        >
            <template #acoes>
                <Abas v-model="aba" :itens="ABAS" rotulo-grupo="Seções do dicionário" />
            </template>
        </CabecalhoPagina>

        <AbaAcordes v-if="aba === 'acordes'" />
        <AbaProgressoes v-else />
    </Pagina>
</template>
