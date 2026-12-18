<script setup lang="ts">
import MenuTopo from './MenuTopo.vue'

// #region Layout padrão: menu fixo + contêiner de conteúdo
withDefaults(defineProps<{ largura?: 'leitura' | 'ampla' }>(), { largura: 'leitura' })
// #endregion
</script>

<template>
    <div class="pagina">
        <MenuTopo />
        <!-- Barras fixas próprias da tela (ex.: abas do dicionário) -->
        <slot name="barras" />
        <main class="pagina__conteudo" :class="`pagina__conteudo--${largura}`">
            <slot />
        </main>
    </div>
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Estrutura da página */
.pagina {
    @apply min-h-screen;
}
/* Espaço inferior para a barra de navegação do celular não cobrir conteúdo */
.pagina__conteudo {
    @apply conteiner flex flex-col gap-8 pt-8 pb-28 sm:gap-10 md:pb-16 sm:pt-12;
}
.pagina__conteudo--ampla {
    @apply max-w-7xl;
}
/* #endregion */
</style>
