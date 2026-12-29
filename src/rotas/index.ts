import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useProgressStore } from '../compartilhado/progresso.estado'

// #region Rotas: cada caminho espelha a pasta da tela em src/modulos

const rotas: RouteRecordRaw[] = [
    { path: '/', redirect: '/painel' },
    { path: '/dicionario', component: () => import('../modulos/dicionario/DicionarioTela.vue') },
    { path: '/boas-vindas', component: () => import('../modulos/boas-vindas/BoasVindasTela.vue') },
    { path: '/painel', component: () => import('../modulos/painel/PainelTela.vue'), meta: { exigeNome: true } },
    { path: '/licoes/introducao', component: () => import('../modulos/licoes/introducao/IntroducaoTela.vue') },
    { path: '/licoes/acordes', component: () => import('../modulos/licoes/acordes/AcordesTela.vue') },
    { path: '/licoes/escalas', component: () => import('../modulos/licoes/escalas/EscalasTela.vue') },
    { path: '/praticar', redirect: '/praticar/treino' },
    { path: '/praticar/treino', component: () => import('../modulos/praticar/treino/TreinoTela.vue') },
    { path: '/praticar/afinador', component: () => import('../modulos/praticar/afinador/AfinadorTela.vue') },
    { path: '/praticar/metronomo', component: () => import('../modulos/praticar/metronomo/MetronomoTela.vue') },
    { path: '/praticar/reconhecer', component: () => import('../modulos/praticar/reconhecer/ReconhecerTela.vue') },
    { path: '/licoes/guitarra', component: () => import('../modulos/licoes/guitarra/GuitarraTela.vue') },
    { path: '/evolucao', component: () => import('../modulos/evolucao/EvolucaoTela.vue') },
    { path: '/creditos', component: () => import('../modulos/creditos/CreditosTela.vue') },
    { path: '/musicas', component: () => import('../modulos/musicas/MusicasTela.vue') },
    { path: '/musicas/:id', component: () => import('../modulos/musicas/TocarMusicaTela.vue'), props: true },
    { path: '/ritmos', component: () => import('../modulos/ritmos/RitmosTela.vue') },
    { path: '/ritmos/:id', component: () => import('../modulos/ritmos/TocarRitmoTela.vue'), props: true },
    { path: '/trilha/dia/:dia', component: () => import('../modulos/trilha/DiaTrilhaTela.vue'), props: true },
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
    // Tela nova começa no topo; voltar restaura a posição
    scrollBehavior: (_para, _de, salva) => salva ?? { top: 0 },
})

// #region Guarda: telas que exigem nome redirecionam antes de renderizar (sem "flash")

declare module 'vue-router' {
    interface RouteMeta {
        exigeNome?: boolean
    }
}

router.beforeEach((destino) => {
    if (destino.meta.exigeNome && !useProgressStore().userName) return '/boas-vindas'
})

// #endregion

export default router
