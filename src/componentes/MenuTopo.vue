<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProgressStore } from '../compartilhado/progresso.estado'
import { BookOpen, Dumbbell, GraduationCap, LayoutDashboard, Music } from 'lucide-vue-next'
import MenuAjustes from './MenuAjustes.vue'

const roteador = useRouter()
const rota = useRoute()
const progresso = useProgressStore()

// #region Itens de navegação
// `secao`: prefixo de rota que mantém o item ativo (ex.: qualquer lição)
const ITENS = [
    { rotulo: 'Início', rota: '/painel', secao: '/painel', icone: LayoutDashboard },
    { rotulo: 'Músicas', rota: '/musicas', secao: '/musicas', icone: Music },
    { rotulo: 'Dicionário', rota: '/dicionario', secao: '/dicionario', icone: BookOpen },
    { rotulo: 'Lições', rota: '/licoes/introducao', secao: '/licoes', icone: GraduationCap },
    { rotulo: 'Praticar', rota: '/praticar/treino', secao: '/praticar', icone: Dumbbell },
] as const

// Indica se a rota atual pertence à seção do item
const estaAtivo = (secao: string) => rota.path === secao || rota.path.startsWith(`${secao}/`)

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
                    :class="{ 'menu-topo__link--ativo': estaAtivo(item.secao) }"
                    :aria-current="estaAtivo(item.secao) ? 'page' : undefined"
                    :title="item.rotulo"
                    @click="navegar(item.rota)"
                >
                    <component :is="item.icone" class="menu-topo__link-icone" aria-hidden="true" />
                    <span class="menu-topo__link-rotulo">{{ item.rotulo }}</span>
                </button>
            </nav>

            <div class="menu-topo__lado">
                <MenuAjustes />
                <div v-if="progresso.userName" class="menu-topo__usuario">
                    <span class="menu-topo__usuario-nome" :title="progresso.userName">{{ progresso.userName }}</span>
                    <span class="menu-topo__avatar" aria-hidden="true">{{ inicialUsuario }}</span>
                </div>
                <button v-else type="button" class="menu-topo__entrar" @click="roteador.push('/boas-vindas')">
                    Entrar
                </button>
            </div>
        </div>
    </header>
    <!-- #endregion -->
</template>

<style scoped>
@reference "../estilos/principal.css";

/* #region Barra superior translúcida */
.menu-topo {
    @apply sticky top-0 z-50 border-b border-borda;
}
/* Fundo translúcido num pseudo-elemento: backdrop-filter no próprio header
   prenderia a navegação fixa (barra inferior do celular) dentro dele */
.menu-topo::before {
    @apply pointer-events-none absolute inset-0 -z-10 bg-fundo/80 backdrop-blur-xl;
    content: '';
}
.menu-topo__conteudo {
    @apply mx-auto flex h-14 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8;
}
/* #endregion */

/* #region Marca: selo com gradiente + nome */
.menu-topo__marca {
    @apply transicao flex shrink-0 items-center gap-2.5 rounded-controle;
}
.menu-topo__marca-icone {
    @apply fundo-marca h-8 w-8 rounded-[0.625rem] p-1.5 text-white shadow-marca;
}
.menu-topo__titulo {
    @apply md:max-lg:sr-only text-subtitulo font-bold tracking-tight text-texto;
}
/* #endregion */

/* #region Navegação: em linha no desktop, barra inferior no celular */
.menu-topo__nav {
    @apply fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-borda bg-fundo/90 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:static md:flex md:gap-1 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none;
}
.menu-topo__link {
    @apply transicao flex flex-col items-center gap-1 rounded-controle px-1 py-1.5 text-legenda font-medium text-texto-3 hover:text-texto md:h-9 md:flex-row md:gap-2 md:px-3 md:py-0 md:text-sm md:hover:bg-superficie-2;
}
.menu-topo__link--ativo,
.menu-topo__link--ativo:hover {
    @apply text-marca-clara md:bg-marca/15;
}
.menu-topo__link-icone {
    @apply h-5 w-5 md:h-4 md:w-4;
}
/* Em tablet (md) só ícones, para o topo caber; o rótulo segue para leitores de tela */
.menu-topo__link-rotulo {
    @apply leading-none md:max-lg:sr-only;
}
/* #endregion */

/* #region Lado direito: timbre + usuário / entrar */
.menu-topo__lado {
    @apply ml-auto flex min-w-0 items-center gap-2;
}
.menu-topo__usuario {
    @apply flex min-w-0 shrink items-center gap-2.5;
}
/* Nome truncado com reticências para nunca alargar o topo */
.menu-topo__usuario-nome {
    @apply hidden max-w-[10rem] min-w-0 truncate text-sm text-texto-2 sm:block md:max-lg:hidden;
}
.menu-topo__avatar {
    @apply flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 text-sm font-bold text-texto ring-1 ring-borda-forte;
}
.menu-topo__entrar {
    @apply transicao h-9 rounded-controle bg-marca-escura px-4 text-sm font-semibold text-white shadow-marca hover:bg-marca;
}
/* #endregion */
</style>
