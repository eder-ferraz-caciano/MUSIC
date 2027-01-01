<script setup lang="ts">
import { useRouter } from 'vue-router'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import NavegacaoLicoes from '../componentes/NavegacaoLicoes.vue'
import Cartao from '../../../componentes/Cartao.vue'
import Pagina from '../../../componentes/Pagina.vue'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import FechamentoLicao from '../componentes/FechamentoLicao.vue'
import CartaoBracoCompleto from './componentes/CartaoBracoCompleto.vue'
import CartaoEscalaNatural from './componentes/CartaoEscalaNatural.vue'
import NotasCromaticas from './componentes/NotasCromaticas.vue'

// #region Estado e ações

const roteador = useRouter()
const progresso = useProgressStore()
const instrumento = usePreferencias()

/** Marca a lição como concluída e volta ao painel. */
const concluirLicao = () => {
    progresso.markLessonComplete('intro')
    roteador.push('/painel')
}

// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <!-- #region Cabeçalho -->
        <CabecalhoPagina
            sobretitulo="Módulo 1 · Fundamentos"
            :titulo="`Introdução ${instrumento.instrumento === 'guitarra' ? 'à guitarra' : 'ao violão'} e às notas musicais`"
        >
            <template #descricao>
                Bem-vindo ao início da sua jornada<template v-if="progresso.userName"
                    >, <strong>{{ progresso.userName }}</strong></template
                >! O braço {{ instrumento.instrumento === 'guitarra' ? 'da guitarra' : 'do violão' }} mostra as notas em
                ordem: cada casa sobe um pouquinho o som. São <strong>12 notas no total</strong>.
            </template>
        </CabecalhoPagina>
        <NavegacaoLicoes />
        <SeletorTimbre />
        <!-- #endregion -->

        <!-- #region As 12 notas -->
        <Cartao titulo="As 12 notas" subtitulo="Dó, Dó♯, Ré, Ré♯, Mi, Fá, Fá♯, Sol, Sol♯, Lá, Lá♯, Si">
            <NotasCromaticas />
            <p class="observacao-notas">
                Repare que entre Mi (E) e Fá (F), e entre Si (B) e Dó (C), <strong>não há nota intermediária</strong>: a
                distância é de meio-tom (uma casa).
                {{ instrumento.instrumento === 'guitarra' ? 'Na guitarra' : 'No violão' }}, avançar uma casa significa
                pular para a próxima nota desta lista.
            </p>
        </Cartao>
        <!-- #endregion -->

        <CartaoBracoCompleto />
        <CartaoEscalaNatural />

        <FechamentoLicao
            exercicio="notas"
            titulo-exercicio="notas nas cordas 6 e 5"
            :feita="progresso.isLessonComplete('intro')"
            @concluir="concluirLicao"
        />
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Observação sob as notas */
.observacao-notas {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>
