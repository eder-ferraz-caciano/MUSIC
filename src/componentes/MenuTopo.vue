<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { CURSOS, rotaDaAula } from '../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../compartilhado/aprendizados/aprendizados.estado'
import { usePreferencias } from '../compartilhado/preferencias.estado'
import { useProgressStore } from '../compartilhado/progresso.estado'
import { BookOpen, Drum, Dumbbell, GraduationCap, LayoutDashboard, Music } from 'lucide-vue-next'
import MenuAjustes from './MenuAjustes.vue'
import LogoMusic from './LogoMusic.vue'

const roteador = useRouter()
const rota = useRoute()
const progresso = useProgressStore()
const preferencias = usePreferencias()
const aprendizados = useAprendizados()

// #region Itens de navegação
/** Quem estuda teclado ou voz volta para a próxima aula do próprio curso. */
const rotaDasLicoes = computed(() => {
    const { curso } = preferencias
    if (!curso) return '/licoes/introducao'
    const proxima = aprendizados.proximaAula(curso)
    return proxima ? rotaDaAula(curso, proxima.id) : CURSOS[curso].rota
})
// `secao`: prefixo de rota que mantém o item ativo (ex.: qualquer lição)
const ITENS = computed(() => [
    { rotulo: 'Início', rota: '/painel', secao: '/painel', icone: LayoutDashboard },
    { rotulo: 'Músicas', rota: '/musicas', secao: '/musicas', icone: Music },
    { rotulo: 'Ritmos', rota: '/ritmos', secao: '/ritmos', icone: Drum },
    { rotulo: 'Dicionário', rota: '/dicionario', secao: '/dicionario', icone: BookOpen },
    {
        rotulo: 'Lições',
        rota: rotaDasLicoes.value,
        secao: '/licoes',
        icone: GraduationCap,
    },
    { rotulo: 'Praticar', rota: '/praticar/treino', secao: '/praticar', icone: Dumbbell },
])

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
            <button type="button" class="menu-topo__marca" aria-label="Music — início" @click="navegar('/painel')">
                <LogoMusic :tamanho="30" />
                <span class="menu-topo__titulo">Music</span>
            </button>

            <nav class="menu-topo__nav" aria-label="Principal">
                <button
                    v-for="item in ITENS"
                    :key="item.secao"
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
                    <!-- Avatar leva à sua evolução (antes parecia botão e não fazia nada) -->
                    <RouterLink to="/evolucao" class="menu-topo__avatar" aria-label="Sua evolução">{{
                        inicialUsuario
                    }}</RouterLink>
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
    @apply pointer-events-none absolute inset-0 -z-10 bg-fundo/95 backdrop-blur-xl;
    content: '';
}
.menu-topo__conteudo {
    @apply mx-auto flex h-14 w-full max-w-7xl items-center gap-[min(1rem,4vw)] px-[min(1rem,4vw)] sm:px-6 lg:px-8;
}
/* #endregion */

/* #region Marca: roseta + "Music" em display pesado; gira de leve no hover */
.menu-topo__marca {
    @apply transicao flex min-h-11 shrink-0 items-center gap-2 rounded-controle;
}
.menu-topo__marca :deep(svg) {
    transition: transform 0.6s var(--ease-corda);
}
.menu-topo__marca:hover :deep(svg) {
    transform: rotate(30deg);
}
.menu-topo__titulo {
    @apply font-display text-[min(1.6rem,8vw)] leading-none font-black tracking-[-0.05em] text-texto italic md:max-lg:sr-only;
}
/* #endregion */

/* #region Navegação: em linha no desktop, barra inferior no celular */
.menu-topo__nav {
    @apply fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-borda bg-fundo/90 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:static md:flex md:gap-1 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none;
}
.menu-topo__link {
    @apply transicao flex flex-col items-center gap-1 rounded-controle py-1.5 text-xs font-medium text-texto-3 hover:text-texto md:h-10 md:flex-row md:gap-1.5 md:px-2 md:py-0 md:text-xs lg:gap-2 lg:px-3 lg:text-sm md:hover:bg-superficie-2;
}
.menu-topo__link--ativo,
.menu-topo__link--ativo:hover {
    @apply text-texto md:bg-transparent md:shadow-[inset_0_-2px_0_var(--color-marca)] md:rounded-none;
}
.menu-topo__link-icone {
    @apply h-5 w-5 md:h-4 md:w-4;
}
/* Em tablet (md) rótulo menor ao lado do ícone; no desktop (lg) tamanho normal */
.menu-topo__link-rotulo {
    @apply leading-none;
}
/* Letra ampliada no celular: o rótulo para no espaço da coluna, sem encostar no vizinho */
@media (width < 48rem) {
    .menu-topo__link-rotulo {
        font-size: min(0.75rem, 3.3vw);
    }
}
/* Celular deitado: menu e barra inferior mais baixos, para sobrar tela */
/* px: com a letra ampliada, rem trataria a tela em pé como deitada */
@media (height < 416px) {
    .menu-topo {
        @apply relative;
    }
    .menu-topo__link {
        @apply max-md:min-h-10 max-md:justify-center;
    }
    .menu-topo__link-rotulo {
        @apply max-md:sr-only;
    }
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
    @apply flex size-[min(2.5rem,14vw)] shrink-0 items-center justify-center rounded-full bg-destaque font-display text-sm font-black text-tinta;
}
.menu-topo__entrar {
    @apply transicao h-10 rounded-controle bg-marca px-4 text-sm font-bold text-tinta hover:bg-marca-clara;
}
/* #endregion */
</style>
