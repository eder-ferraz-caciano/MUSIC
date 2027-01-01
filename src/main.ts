import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './estilos/principal.css'
import App from './App.vue'
import router, { escreverTitulo } from './rotas'
import { aoRestaurarEmOutraAba } from './compartilhado/copia-progresso'
import { registrarAppOffline } from './compartilhado/versao-nova'
import { guardarSonsUsados } from './compartilhado/sons-offline'

aoRestaurarEmOutraAba(() => window.location.reload())

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
// O nome na tela de abertura fica até a primeira tela chegar (rede lenta)
void router
    .isReady()
    .catch(() => undefined)
    .then(() => {
        app.mount('#app')
        // Na primeira abertura a rota fica pronta antes de a tela existir: só agora há o nome do item
        escreverTitulo(router.currentRoute.value)
    })

// #region Service worker: só em produção; se o navegador bloquear, o app segue online sem erro no console
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    registrarAppOffline()
        .then(guardarSonsUsados)
        .catch(() => console.info('Modo offline indisponível neste navegador.'))
}
// #endregion
