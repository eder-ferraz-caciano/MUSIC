<script setup lang="ts">
import Pagina from '../../componentes/Pagina.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import { CREDITOS, NOTA_REPERTORIO } from './creditos.dados'
// #region Créditos: atribuição exigida pelas licenças (CC BY, OFL)
// #endregion
</script>

<template>
    <Pagina>
        <CabecalhoPagina
            sobretitulo="Quem toca junto com a gente."
            titulo="Créditos"
            descricao="Obras de terceiros usadas pelo Music, com autor, licença e link."
        />

        <!-- #region Lista de créditos -->
        <ul class="creditos">
            <li v-for="c in CREDITOS" :key="c.obra" class="creditos__item">
                <p class="creditos__uso">{{ c.uso }}</p>
                <a class="creditos__obra" :href="c.linkObra" target="_blank" rel="noopener">{{ c.obra }}</a>
                <p class="creditos__autor">{{ c.autor }}</p>
                <a class="creditos__licenca" :href="c.linkLicenca" target="_blank" rel="noopener">{{ c.licenca }}</a>
            </li>
        </ul>
        <!-- #endregion -->

        <!-- Atribuição completa e SHA-256 dos sons gravados -->
        <a class="creditos__arquivo" href="samples/LICENSE-SAMPLES.html" target="_blank" rel="noopener"
            >Licença e origem dos sons gravados</a
        >
        <p class="creditos__nota">{{ NOTA_REPERTORIO }}</p>
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Ficha de cada obra: uso, obra, autor e licença */
.creditos {
    @apply grid gap-px overflow-hidden rounded-cartao border border-borda bg-borda sm:grid-cols-2;
}
.creditos__item {
    @apply flex flex-col gap-1 bg-superficie-1 p-5;
}
.creditos__uso {
    @apply text-sobretitulo text-texto-3 uppercase;
}
.creditos__obra {
    @apply alvo-toque self-start font-display text-subtitulo font-black text-texto underline decoration-borda-forte underline-offset-4 hover:decoration-marca;
}
.creditos__autor {
    @apply text-legenda text-texto-2;
}
.creditos__licenca {
    @apply alvo-toque self-start font-mono text-sm text-destaque hover:underline;
}
.creditos__arquivo {
    @apply alvo-toque self-start text-legenda text-destaque underline underline-offset-4;
}
.creditos__nota {
    @apply max-w-2xl font-serifa text-lg text-texto-2 italic;
}
/* #endregion */
</style>
