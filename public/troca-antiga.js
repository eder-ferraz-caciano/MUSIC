// #region Service worker: assume sozinho quando o aparelho ainda guarda a versão "Roda"
// Aquela versão não sabe avisar que há outra; as seguintes esperam o aluno tocar em "Atualizar" (AvisoVersao)
let haviaRoda = false

/** Alguma página inicial guardada ainda é da versão "Roda"? */
async function guardaRoda() {
    for (const nome of await caches.keys()) {
        const cache = await caches.open(nome)
        for (const pedido of await cache.keys()) {
            if (!new URL(pedido.url).pathname.endsWith('/index.html')) continue
            const pagina = await cache.match(pedido)
            if (pagina && (await pagina.text()).includes('<title>Roda')) return true
        }
    }
    return false
}

self.addEventListener('install', (evento) => {
    evento.waitUntil(
        guardaRoda().then((sim) => {
            haviaRoda = sim
            if (sim) return self.skipWaiting()
        }),
    )
})

// As telas abertas ainda são as antigas: reabre cada uma no mesmo endereço, já na versão nova
self.addEventListener('activate', (evento) => {
    if (!haviaRoda) return
    evento.waitUntil(
        self.clients
            .claim()
            .then(() => self.clients.matchAll({ type: 'window' }))
            .then((telas) => {
                for (const tela of telas) {
                    const endereco = new URL(tela.url)
                    // Só com o # igual o navegador não recarregaria; o index.html limpa este parâmetro
                    endereco.search = '?nova'
                    // Sem esperar: a página nova só abre depois que esta ativação termina
                    tela.navigate(endereco.href).catch(() => undefined)
                }
            }),
    )
})
// #endregion
