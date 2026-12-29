<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import AvisoSom from '../../../componentes/AvisoSom.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import GradeRitmo from '../../../componentes/GradeRitmo.vue'
import { NIVEIS_RITMO, TECNICAS_RITMO, type Ritmo } from '../../../compartilhado/ritmos'
import { usePlayerRitmo } from '../usePlayerRitmo'
import ControlesRitmo from './ControlesRitmo.vue'
import DicasRitmo from './DicasRitmo.vue'
import NavegacaoRitmos from './NavegacaoRitmos.vue'
import ProgressaoRitmo from './ProgressaoRitmo.vue'

// #region Tela de um ritmo: batida, controles, progressão e dicas
const props = defineProps<{ ritmo: Ritmo }>()
const player = usePlayerRitmo(props.ritmo)
const meta = computed(() =>
    [
        props.ritmo.origem === 'brasil' ? 'Brasileiro' : 'Internacional',
        NIVEIS_RITMO[props.ritmo.nivel],
        props.ritmo.compasso,
        TECNICAS_RITMO[props.ritmo.tecnica],
    ].join(' · '),
)
// #endregion

// #region Atalho: espaço toca/para (ignorado em campos e botões)
const aoTeclar = (e: KeyboardEvent) => {
    const alvo = e.target as HTMLElement | null
    if (e.code !== 'Space' || alvo?.closest('input, textarea, select, button, a, [contenteditable]')) return
    e.preventDefault()
    player.alternar()
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar))
// #endregion
</script>

<template>
    <CabecalhoPagina :sobretitulo="meta" :titulo="ritmo.nome" :descricao="ritmo.resumo" />
    <Cartao variante="destaque">
        <GradeRitmo :ritmo="ritmo" :celula-atual="player.quadro.value.celula" />
        <AvisoSom />
        <ControlesRitmo :player="player" />
    </Cartao>
    <div class="player-ritmo__colunas">
        <ProgressaoRitmo :ritmo="ritmo" :atual="player.quadro.value.acorde" :tocando="player.tocando.value" />
        <DicasRitmo :ritmo="ritmo" />
    </div>
    <NavegacaoRitmos :ritmo="ritmo" />
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Progressão e dicas lado a lado no desktop */
.player-ritmo__colunas {
    @apply grid gap-6 lg:grid-cols-2 lg:items-start;
}
/* #endregion */
</style>
