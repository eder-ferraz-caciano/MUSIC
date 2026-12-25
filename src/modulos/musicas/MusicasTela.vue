<script setup lang="ts">
import { computed, ref } from 'vue'
import Pagina from '../../componentes/Pagina.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Botao from '../../componentes/Botao.vue'
import CartaoMusica from './componentes/CartaoMusica.vue'
import { MUSICAS } from './musicas.dados'
import type { NivelMusica } from './musicas.tipos'

// #region Filtro por nível
const FILTROS: { valor: NivelMusica | null; rotulo: string }[] = [
    { valor: null, rotulo: 'Todas' },
    { valor: 1, rotulo: 'Iniciante' },
    { valor: 2, rotulo: 'Básico' },
    { valor: 3, rotulo: 'Intermediário' },
]
const nivel = ref<NivelMusica | null>(null)
// Do mais fácil ao mais difícil (ordem estável dentro do nível)
const visiveis = computed(() =>
    [...MUSICAS.filter((m) => nivel.value === null || m.nivel === nivel.value)].sort((a, b) => a.nivel - b.nivel),
)
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina
            sobretitulo="Aprender tocando"
            titulo="Músicas"
            descricao="Cifras simples que rolam no tempo do metrônomo. Repertório de domínio público e composições originais."
        />
        <div class="musicas__filtro" role="group" aria-label="Filtrar por nível">
            <Botao
                v-for="f in FILTROS"
                :key="f.rotulo"
                tamanho="sm"
                forma="pilula"
                :ativo="nivel === f.valor"
                :aria-pressed="nivel === f.valor"
                @click="nivel = f.valor"
            >
                {{ f.rotulo }}
            </Botao>
        </div>
        <ol class="musicas__indice">
            <CartaoMusica v-for="(m, i) in visiveis" :key="m.id" :musica="m" :numero="i + 1" />
        </ol>
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Filtro e índice do caderno */
.musicas__filtro {
    @apply -mt-4 flex flex-wrap gap-2;
}
.musicas__indice {
    @apply flex flex-col border-t border-borda-forte;
}
/* #endregion */
</style>
