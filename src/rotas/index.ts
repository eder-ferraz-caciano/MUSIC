import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

// #region Rotas: cada caminho espelha a pasta da tela em src/modulos

const rotas: RouteRecordRaw[] = [
    { path: '/', redirect: '/dicionario' },
    { path: '/dicionario', component: () => import('../modulos/dicionario/DicionarioTela.vue') },
    { path: '/boas-vindas', component: () => import('../modulos/boas-vindas/BoasVindasTela.vue') },
    { path: '/painel', component: () => import('../modulos/painel/PainelTela.vue') },
    { path: '/licoes/introducao', component: () => import('../modulos/licoes/introducao/IntroducaoTela.vue') },
    { path: '/licoes/acordes', component: () => import('../modulos/licoes/acordes/AcordesTela.vue') },
    { path: '/licoes/escalas', component: () => import('../modulos/licoes/escalas/EscalasTela.vue') },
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
    { path: '/:qualquer(.*)*', redirect: '/dicionario' },
]

// #endregion

const router = createRouter({
    history: createWebHashHistory(),
    routes: [...rotas, ...caminhosAntigos],
})

export default router
