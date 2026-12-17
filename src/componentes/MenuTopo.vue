<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProgressStore } from '../compartilhado/progresso.estado'
import { BookOpen, LayoutDashboard, GraduationCap, Music2, Grid3x3 } from 'lucide-vue-next'

const roteador = useRouter()
const rota = useRoute()
const progresso = useProgressStore()

// #region Itens de navegação
const ITENS = [
    { rotulo: 'Dicionário', rota: '/dicionario', icone: BookOpen },
    { rotulo: 'Painel', rota: '/painel', icone: LayoutDashboard },
    { rotulo: 'Introdução', rota: '/licoes/introducao', icone: GraduationCap },
    { rotulo: 'Acordes', rota: '/licoes/acordes', icone: Music2 },
    { rotulo: 'Escalas', rota: '/licoes/escalas', icone: Grid3x3 },
] as const

// Indica se o item corresponde à rota atual
const estaAtivo = (destino: string) => rota.path === destino

// Navega; o Painel exige nome cadastrado, senão vai para boas-vindas
const navegar = (destino: string) => {
    if (destino === '/painel') roteador.push(progresso.userName ? '/painel' : '/boas-vindas')
    else roteador.push(destino)
}
// #endregion

// #region Usuário
// Inicial do nome para o avatar
const inicialUsuario = computed(() => (progresso.userName ? progresso.userName.charAt(0).toUpperCase() : ''))
// #endregion
</script>

<template>
    <!-- #region Cabeçalho fixo -->
    <header class="menu-topo">
        <div class="menu-topo__conteudo">
            <button type="button" class="menu-topo__marca" @click="roteador.push('/dicionario')">
                <BookOpen class="menu-topo__marca-icone" aria-hidden="true" />
                <h1 class="menu-topo__titulo">Master Strings</h1>
            </button>

            <nav class="menu-topo__nav" aria-label="Principal">
                <button
                    v-for="item in ITENS"
                    :key="item.rota"
                    type="button"
                    class="menu-topo__link"
                    :class="{ 'menu-topo__link--ativo': estaAtivo(item.rota) }"
                    :aria-current="estaAtivo(item.rota) ? 'page' : undefined"
                    :aria-label="item.rotulo"
                    @click="navegar(item.rota)"
                >
                    <component :is="item.icone" class="menu-topo__link-icone" aria-hidden="true" />
                    <span class="menu-topo__link-rotulo">{{ item.rotulo }}</span>
                </button>
            </nav>

            <div v-if="progresso.userName" class="menu-topo__usuario">
                <span class="menu-topo__usuario-nome">{{ progresso.userName }}</span>
                <span class="menu-topo__avatar" aria-hidden="true">{{ inicialUsuario }}</span>
            </div>
            <button v-else type="button" class="menu-topo__entrar" @click="roteador.push('/boas-vindas')">
                Entrar
            </button>
        </div>
    </header>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Barra e marca */
.menu-topo {
    @apply sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md;
}
.menu-topo__conteudo {
    @apply mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-8;
}
.menu-topo__marca {
    @apply flex shrink-0 items-center gap-2;
}
.menu-topo__marca-icone {
    @apply h-6 w-6 text-purple-400;
}
.menu-topo__titulo {
    @apply bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-lg font-black text-transparent sm:text-xl;
}
/* #endregion */

/* #region Links de navegação */
.menu-topo__nav {
    @apply flex flex-wrap items-center gap-1;
}
.menu-topo__link {
    @apply flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-semibold text-zinc-400 transition-all hover:bg-zinc-900 hover:text-white sm:px-3;
}
.menu-topo__link--ativo,
.menu-topo__link--ativo:hover {
    @apply border-purple-500/40 bg-purple-500/20 text-purple-300;
}
.menu-topo__link-icone {
    @apply h-4 w-4;
}
.menu-topo__link-rotulo {
    @apply hidden md:inline;
}
/* #endregion */

/* #region Usuário / entrar */
.menu-topo__usuario {
    @apply ml-auto flex shrink-0 items-center gap-2;
}
.menu-topo__usuario-nome {
    @apply hidden text-xs text-zinc-400 sm:block;
}
.menu-topo__avatar {
    @apply flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-zinc-300;
}
.menu-topo__entrar {
    @apply ml-auto rounded-lg bg-purple-500 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-purple-400;
}
/* #endregion */
</style>
