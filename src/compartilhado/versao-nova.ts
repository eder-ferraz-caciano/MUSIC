import { ref } from 'vue'

// #region Service worker: registro e aviso de versão nova (quem decide a hora de trocar é o aluno)

/** Há uma versão nova baixada, esperando a troca. */
export const versaoNova = ref(false)
let esperando: ServiceWorker | null = null

/** Registra o service worker e acompanha a chegada de versões novas. */
export async function registrarAppOffline() {
    const sw = navigator.serviceWorker
    const registro = await sw.register('./sw.js', { scope: './' })
    const conferir = () => {
        // Sem controlador é a primeira instalação: não há versão antiga na tela
        if (!registro.waiting || !sw.controller) return
        esperando = registro.waiting
        versaoNova.value = true
    }
    conferir()
    registro.addEventListener('updatefound', () =>
        registro.installing?.addEventListener('statechange', function () {
            if (this.state === 'installed') conferir()
        }),
    )
    // App aberto por dias: ao voltar à aba, procura versão nova (sem rede, tenta na próxima)
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registro.update().catch(() => undefined)
    })
}

/** Troca para a versão nova e recarrega a página já nela. */
export function atualizarApp() {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    esperando?.postMessage({ type: 'SKIP_WAITING' })
}

// #endregion
