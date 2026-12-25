import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './estilos/principal.css'
import App from './App.vue'
import router from './rotas'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.mount('#app')

// #region Service worker: só em produção; se o navegador bloquear, o app segue online sem erro no console
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        console.info('Modo offline indisponível neste navegador.')
    })
}
// #endregion
