<script setup lang="ts">
import { useRouter } from 'vue-router'
import MenuTopo from '../../../componentes/MenuTopo.vue'
import { audio } from '../../../compartilhado/audio'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import BotaoConcluirModulo from '../componentes/BotaoConcluirModulo.vue'
import CartaoBracoCompleto from './componentes/CartaoBracoCompleto.vue'
import CartaoEscalaNatural from './componentes/CartaoEscalaNatural.vue'
import NotasCromaticas from './componentes/NotasCromaticas.vue'

// #region Estado e ações

audio.setPreset('steel')

const roteador = useRouter()
const progresso = useProgressStore()

/** Marca a lição como concluída e volta ao painel. */
const concluirLicao = () => {
    progresso.markLessonComplete('intro')
    roteador.push('/painel')
}

// #endregion
</script>

<template>
    <div class="tela-introducao">
        <MenuTopo />
        <main class="tela-introducao__conteudo">
            <h1 class="tela-introducao__titulo">Módulo 1: Introdução à Guitarra e Notas Musicais</h1>

            <!-- #region Texto introdutório -->
            <div class="texto-introducao">
                <p>
                    Bem-vindo ao início da sua jornada,
                    <span class="texto-introducao__nome">{{ progresso.userName }}</span>!
                </p>
                <p>
                    O braço da guitarra (ou violão) é basicamente uma tabela matemática de frequências! Existem
                    <strong>12 notas musicais no total</strong> na música ocidental (Dó, Dó#, Ré, Ré#, Mi, Fá, Fá#, Sol,
                    Sol#, Lá, Lá#, Si).
                </p>
                <NotasCromaticas />
                <p class="texto-introducao__observacao">
                    Repare que Mi (E) para Fá (F), e Si (B) para Dó (C) <strong>não têm sustenido (#)</strong>. Na
                    guitarra, avançar UMA casa significa pular para a PRÓXIMA nota desta lista.
                </p>
            </div>
            <!-- #endregion -->

            <CartaoBracoCompleto />
            <CartaoEscalaNatural />

            <!-- #region Conclusão -->
            <div class="conclusao">
                <div>
                    <h4 class="conclusao__titulo">Pronto para avançar?</h4>
                    <p class="conclusao__texto">Marque a lição como concluída.</p>
                </div>
                <BotaoConcluirModulo @concluir="concluirLicao" />
            </div>
            <!-- #endregion -->
        </main>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Tela */
.tela-introducao {
    @apply min-h-screen bg-zinc-950 font-sans text-zinc-50;
}
.tela-introducao__conteudo {
    @apply mx-auto w-[85%] p-6 pb-24 sm:p-12;
}
/* Título com gradiente roxo → azul */
.tela-introducao__titulo {
    @apply mb-6 bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-4xl font-black text-transparent;
}
/* #endregion */

/* #region Texto introdutório */
.texto-introducao {
    @apply mb-12 space-y-6 border-l-2 border-purple-500/30 pl-6 text-lg leading-relaxed text-zinc-300;
}
.texto-introducao__nome {
    @apply font-bold text-white;
}
.texto-introducao__observacao {
    @apply mt-2 text-sm text-zinc-400 italic;
}
/* #endregion */

/* #region Conclusão */
.conclusao {
    @apply mt-12 flex items-center justify-between border-t border-zinc-800 pt-8;
}
.conclusao__titulo {
    @apply text-lg font-bold;
}
.conclusao__texto {
    @apply text-sm text-zinc-500;
}
/* #endregion */
</style>
