<script setup lang="ts">
import { onUnmounted } from 'vue'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import NavegacaoLicoes from '../componentes/NavegacaoLicoes.vue'
import TreinoBend from './componentes/TreinoBend.vue'
import LegendaDiagrama from '../../../componentes/LegendaDiagrama.vue'
import RiffsGuitarra from './componentes/RiffsGuitarra.vue'
import IlustracaoTecnica from '../../../componentes/IlustracaoTecnica.vue'
import { audio } from '../../../compartilhado/audio'
import { useTimbreDaTela } from '../../../compartilhado/timbre'
import { useRouter } from 'vue-router'
import { useProgressStore } from '../../../compartilhado/progresso.estado'
import Botao from '../../../componentes/Botao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById, type DictChord } from '../../dicionario/dados/acordes'

// #region Guitarra: som distorcido, power chords, abafado e bends
const preferencias = usePreferencias()
// Distorção só nesta tela; ao sair, volta o timbre do aluno
const { timbre } = useTimbreDaTela('dist')
onUnmounted(() => audio.silenciar())
const progresso = useProgressStore()
const router = useRouter()
/** Marca o módulo como concluído e volta ao painel. */
const concluir = () => {
    progresso.markLessonComplete('guitar')
    router.push('/painel')
}

// Power chords mais usados (fundamental na 6ª e na 5ª corda)
const POWER = ['E5', 'A5', 'G5', 'D5', 'C5']
    .map((n) => Object.values(chordById).find((c) => c.name === n))
    .filter((c): c is DictChord => !!c)
const tocar = (c: DictChord) =>
    audio.tocarAcorde(
        c.positions.filter((p) => !c.mutedStrings.includes(p.string)).map((p) => audio.notaDaCasa(p.string, p.fret)),
    )
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Módulo 4 · Guitarra" titulo="Guitarra: distorção, power chords e bends">
            <template #descricao>
                Com distorção, menos é mais: dois ou três dedos, cordas abafadas e notas que cantam.
                {{
                    timbre === 'dist'
                        ? 'O som do app mudou para guitarra distorcida nesta lição.'
                        : 'Para ouvir como guitarra distorcida, escolha Distorcida em Som.'
                }}
            </template>
        </CabecalhoPagina>
        <NavegacaoLicoes />
        <SeletorTimbre />

        <!-- #region 1. Power chords -->
        <Cartao titulo="1. Power chords" subtitulo="Só tônica e quinta: soam limpos mesmo com muita distorção.">
            <div class="guitarra__power">
                <DiagramaAcorde v-for="c in POWER" :key="c.id" :chord="c" size="md" @click="tocar(c)" />
            </div>
            <LegendaDiagrama />
            <p class="guitarra__texto">
                {{ preferencias.notar('{E5}, {A5} e {D5} usam a corda solta como tônica. {G5} e {C5} são') }} a forma
                móvel: o dedo 1 na corda 6 (ou 5) dá o nome do acorde, e a forma anda pelo braço. Abafe as outras cordas
                encostando de leve os dedos da mão {{ preferencias.canhoto ? 'direita' : 'esquerda' }}.
            </p>
        </Cartao>
        <!-- #endregion -->

        <!-- #region 2. Abafado com a palma -->
        <Cartao titulo="2. Abafado com a palma (palm mute)">
            <IlustracaoTecnica tipo="palm-mute" />
            <ol class="guitarra__passos">
                <li>Apoie a lateral da mão da palheta sobre as cordas, bem em cima da ponte.</li>
                <li>Toque o {{ preferencias.rotulo('E5') }} em colcheias: o som fica curto e “gordo”, não some.</li>
                <li>Se a nota morrer, a mão está longe da ponte; se soar aberta, está em cima dela demais.</li>
                <li>Alterne 4 golpes abafados e 4 abertos no metrônomo a 80 bpm.</li>
            </ol>
        </Cartao>
        <!-- #endregion -->

        <!-- #region 3. Riffs -->
        <Cartao
            id="riffs"
            titulo="3. Riffs para tocar junto"
            subtitulo="Oito colcheias, duas voltas. Toque junto com o app."
        >
            <RiffsGuitarra />
        </Cartao>
        <!-- #endregion -->

        <!-- #region 4. Bends medidos pelo microfone -->
        <Cartao
            titulo="4. Bends afinados"
            subtitulo="Empurre a corda até a nota chegar ao alvo: o microfone mede quanto subiu."
        >
            <IlustracaoTecnica tipo="bend" />
            <TreinoBend />
        </Cartao>
        <!-- #endregion -->

        <!-- Fecha o módulo: conta no progresso de lições do Painel -->
        <Botao class="guitarra__concluir" variante="primario" @click="concluir">{{
            progresso.isLessonComplete('guitar') ? 'Lição já concluída: voltar ao Início' : 'Concluir lição'
        }}</Botao>
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Botão de conclusão, alinhado à direita */
.guitarra__concluir {
    @apply self-end;
}
/* #endregion */

/* #region Grade de power chords e textos */
.guitarra__power {
    @apply grid grid-cols-[repeat(auto-fill,minmax(208px,1fr))] justify-items-center gap-3;
}
.guitarra__texto {
    @apply text-corpo text-texto-2;
}
.guitarra__passos {
    @apply flex list-decimal flex-col gap-2 pl-5 text-corpo text-texto-2 marker:font-mono marker:text-marca;
}
/* #endregion */
</style>
