<script setup lang="ts">
import { ref, watch } from 'vue'
import { BookOpen, Grid3x3, ListMusic, ListPlus } from 'lucide-vue-next'
import Abas from '../../componentes/Abas.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Pagina from '../../componentes/Pagina.vue'
import SeletorTimbre from '../../componentes/SeletorTimbre.vue'
import AbaAcordes from './componentes/AbaAcordes.vue'
import AbaBraco from './componentes/AbaBraco.vue'
import AbaMinhaProgressao from './componentes/AbaMinhaProgressao.vue'
import AbaProgressoes from './componentes/AbaProgressoes.vue'
import ComoTocar from './componentes/ComoTocar.vue'
import { proverEstadoDicionario } from './dicionario.estado'
import type { Aba } from './dicionario.tipos'

// #region Estado da tela: aba ativa e estado compartilhado com os filhos
const aba = ref<Aba>('acordes')
const { parar, formaPedida } = proverEstadoDicionario()

const ABAS = [
    { id: 'acordes', rotulo: 'Acordes', icone: BookOpen },
    { id: 'braco', rotulo: 'Braço', icone: Grid3x3 },
    { id: 'progressoes', rotulo: 'Progressões', icone: ListMusic },
    { id: 'minha', rotulo: 'Minha', icone: ListPlus },
] as const

/** Trocar de aba interrompe a reprodução em andamento. */
watch(aba, parar)
/** "Todas as formas", no painel do acorde, abre a aba Braço. */
watch(formaPedida, (p) => p && (aba.value = 'braco'))
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina
            sobretitulo="Referência"
            titulo="Dicionário"
            descricao="Toque um acorde para ouvir, veja todas as formas dele no braço ou toque uma progressão inteira na levada e no andamento que você quiser."
        >
            <template #acoes>
                <ComoTocar v-if="aba === 'acordes'" />
                <Abas v-model="aba" :itens="ABAS" rotulo-grupo="Seções do dicionário" />
            </template>
        </CabecalhoPagina>
        <SeletorTimbre />

        <AbaAcordes v-if="aba === 'acordes'" />
        <AbaBraco v-else-if="aba === 'braco'" />
        <AbaProgressoes v-else-if="aba === 'progressoes'" />
        <AbaMinhaProgressao v-else />
    </Pagina>
</template>
