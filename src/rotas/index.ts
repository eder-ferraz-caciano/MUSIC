import { nextTick } from 'vue'
import { createRouter, createWebHashHistory, type RouteLocationNormalized, type RouteRecordRaw } from 'vue-router'
import { useProgressStore } from '../compartilhado/progresso.estado'

// #region Rotas: cada caminho espelha a pasta da tela em src/modulos

const rotas: RouteRecordRaw[] = [
    { path: '/', redirect: '/painel' },
    {
        path: '/dicionario',
        component: () => import('../modulos/dicionario/DicionarioTela.vue'),
        meta: { titulo: 'Dicionário' },
    },
    {
        path: '/boas-vindas',
        component: () => import('../modulos/boas-vindas/BoasVindasTela.vue'),
        meta: { titulo: 'Boas-vindas' },
    },
    {
        path: '/painel',
        component: () => import('../modulos/painel/PainelTela.vue'),
        meta: { titulo: 'Início', exigeNome: true },
    },
    {
        path: '/licoes/introducao',
        component: () => import('../modulos/licoes/introducao/IntroducaoTela.vue'),
        meta: { titulo: 'Introdução' },
    },
    {
        path: '/licoes/acordes',
        component: () => import('../modulos/licoes/acordes/AcordesTela.vue'),
        meta: { titulo: 'Acordes' },
    },
    {
        path: '/licoes/escalas',
        component: () => import('../modulos/licoes/escalas/EscalasTela.vue'),
        meta: { titulo: 'Escalas' },
    },
    { path: '/praticar', redirect: '/praticar/treino' },
    {
        path: '/praticar/treino',
        component: () => import('../modulos/praticar/treino/TreinoTela.vue'),
        meta: { titulo: 'Treino' },
    },
    {
        path: '/praticar/afinador',
        component: () => import('../modulos/praticar/afinador/AfinadorTela.vue'),
        meta: { titulo: 'Afinador' },
    },
    {
        path: '/praticar/metronomo',
        component: () => import('../modulos/praticar/metronomo/MetronomoTela.vue'),
        meta: { titulo: 'Metrônomo' },
    },
    {
        path: '/praticar/reconhecer',
        component: () => import('../modulos/praticar/reconhecer/ReconhecerTela.vue'),
        meta: { titulo: 'Reconhecer acordes' },
    },
    {
        path: '/licoes/guitarra',
        component: () => import('../modulos/licoes/guitarra/GuitarraTela.vue'),
        meta: { titulo: 'Guitarra' },
    },
    // A aula aberta faz parte do endereço: dá para voltar e compartilhar
    {
        path: '/licoes/teclado/:aula?',
        component: () => import('../modulos/licoes/teclado/TecladoTela.vue'),
        props: true,
        meta: { titulo: 'Teclado' },
    },
    {
        path: '/licoes/vozes/:aula?',
        component: () => import('../modulos/licoes/vozes/VozesTela.vue'),
        props: true,
        meta: { titulo: 'Vozes' },
    },
    {
        path: '/evolucao',
        component: () => import('../modulos/evolucao/EvolucaoTela.vue'),
        meta: { titulo: 'Sua evolução' },
    },
    {
        path: '/creditos',
        component: () => import('../modulos/creditos/CreditosTela.vue'),
        meta: { titulo: 'Créditos' },
    },
    { path: '/musicas', component: () => import('../modulos/musicas/MusicasTela.vue'), meta: { titulo: 'Músicas' } },
    {
        path: '/musicas/:id',
        component: () => import('../modulos/musicas/TocarMusicaTela.vue'),
        props: true,
        meta: { titulo: 'Música' },
    },
    { path: '/ritmos', component: () => import('../modulos/ritmos/RitmosTela.vue'), meta: { titulo: 'Ritmos' } },
    {
        path: '/ritmos/:id',
        component: () => import('../modulos/ritmos/TocarRitmoTela.vue'),
        props: true,
        meta: { titulo: 'Ritmo' },
    },
    {
        path: '/trilha/dia/:dia',
        component: () => import('../modulos/trilha/DiaTrilhaTela.vue'),
        props: true,
        meta: { titulo: 'Trilha' },
    },
]

// #endregion

// #region Caminhos antigos: mantêm links e favoritos funcionando

const caminhosAntigos: RouteRecordRaw[] = [
    { path: '/dictionary', redirect: '/dicionario' },
    { path: '/welcome', redirect: '/boas-vindas' },
    { path: '/dashboard', redirect: '/painel' },
    { path: '/lesson/intro', redirect: '/licoes/introducao' },
    { path: '/lesson/chords', redirect: '/licoes/acordes' },
    { path: '/lesson/scales', redirect: '/licoes/escalas' },
    // Desconhecidas: dentro de /licoes vão à primeira lição; o resto ao Painel
    { path: '/licoes/:resto(.*)*', redirect: '/licoes/introducao' },
    { path: '/:qualquer(.*)*', redirect: '/painel' },
]

// #endregion

const router = createRouter({
    history: createWebHashHistory(),
    routes: [...rotas, ...caminhosAntigos],
    // Tela nova começa no topo; voltar restaura a posição; trocar só a aba não rola
    // `#exercicio`: abre a aula já no exercício, abaixo do cabeçalho fixo
    scrollBehavior: (para, de, salva) => {
        if (salva) return salva
        if (para.hash) return { el: para.hash, top: 72 }
        return para.path === de.path ? false : { top: 0 }
    },
})

// #region Guarda: telas que exigem nome redirecionam antes de renderizar (sem "flash")

declare module 'vue-router' {
    interface RouteMeta {
        exigeNome?: boolean
        /** Nome da tela na aba do navegador e no leitor de tela. */
        titulo?: string
    }
}

router.beforeEach((destino) => {
    if (destino.meta.exigeNome && !useProgressStore().userName) return '/boas-vindas'
})

// #endregion

// #region Tela nova: título próprio e foco no conteúdo (leitor de tela percebe a troca)

/** Telas de um item (música, ritmo, dia) usam o título que mostram. */
export function escreverTitulo(para: RouteLocationNormalized) {
    const daTela = document.querySelector('main h1')?.textContent?.trim()
    const nome = Object.values(para.params).some(Boolean) && daTela ? daTela : para.meta.titulo
    document.title = nome ? `${nome} · Music` : 'Music'
}

router.afterEach((para, de) => {
    void nextTick(() => {
        escreverTitulo(para)
        // Só quando o foco se perdeu com a tela antiga; a primeira abertura não mexe nele
        const perdido = !document.activeElement || document.activeElement === document.body
        if (!de.matched.length || para.path === de.path || !perdido) return
        const main = document.querySelector<HTMLElement>('main')
        main?.setAttribute('tabindex', '-1')
        main?.focus({ preventScroll: true })
    })
})

// #endregion

export default router
