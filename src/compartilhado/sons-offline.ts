import { ref } from 'vue'
import { PECAS_BATERIA, TOQUES_BATERIA } from './bateria'
import { extensaoSuportada, NOTAS_POR_PASTA, type ExtensaoSample, type PastaSamples } from './samples'

// #region Baixar todos os sons de uma vez, para tocar sem internet

/** Mesmo cache que o service worker consulta (vite.config.ts). */
export const CACHE_SONS = 'samples-locais'
/** Tamanho aproximado de todos os sons, para avisar antes de baixar. */
export const TAMANHO_SONS = '4 MB'
/** Pedidos ao mesmo tempo: rápido sem travar uma rede de celular. */
const EM_PARALELO = 4

export type EstadoSonsOffline = 'verificando' | 'faltam' | 'baixando' | 'prontos' | 'falhou' | 'sem-suporte'

/** Todos os arquivos de som do app no formato do navegador. */
export function arquivosDeSom(ext: ExtensaoSample): string[] {
    const notas = (Object.keys(NOTAS_POR_PASTA) as PastaSamples[]).flatMap((pasta) =>
        NOTAS_POR_PASTA[pasta].map((nota) => `samples/${pasta}/${nota}.${ext}`),
    )
    const bateria = PECAS_BATERIA.flatMap((p) => TOQUES_BATERIA.map((t) => `samples/bateria/${p}-${t}.${ext}`))
    return [...notas, ...bateria]
}

const enderecos = () =>
    arquivosDeSom(extensaoSuportada((m) => document.createElement('audio').canPlayType(m))).map(
        (a) => new URL(import.meta.env.BASE_URL + a, document.baseURI).href,
    )

const estado = ref<EstadoSonsOffline>('verificando')
const feitos = ref(0)
const total = ref(0)

async function faltantes(cache: Cache): Promise<string[]> {
    const todos = enderecos()
    const achados = await Promise.all(todos.map((u) => cache.match(u)))
    total.value = todos.length
    const faltam = todos.filter((_, i) => !achados[i])
    feitos.value = todos.length - faltam.length
    return faltam
}

/** Confere o que já está no aparelho. */
async function conferir() {
    if (estado.value === 'baixando') return
    // Sem service worker (navegador bloqueou) o cache não seria usado ao tocar
    if (typeof caches === 'undefined' || !navigator.serviceWorker) return void (estado.value = 'sem-suporte')
    try {
        estado.value = (await faltantes(await caches.open(CACHE_SONS))).length ? 'faltam' : 'prontos'
    } catch {
        estado.value = 'sem-suporte'
    }
}

/** Baixa só o que falta; uma falha não perde o que já chegou. */
async function baixar() {
    if (estado.value === 'baixando') return
    estado.value = 'baixando'
    // Quem quer usar sem internet não quer que o navegador apague os sons e o progresso para liberar espaço
    void navigator.storage?.persist?.().catch(() => false)
    try {
        const cache = await caches.open(CACHE_SONS)
        const fila = await faltantes(cache)
        const trabalhar = async () => {
            for (let u = fila.shift(); u; u = fila.shift()) {
                await cache.add(u)
                feitos.value++
            }
        }
        await Promise.all(Array.from({ length: EM_PARALELO }, trabalhar))
        estado.value = 'prontos'
    } catch {
        estado.value = 'falhou'
    }
}

/** Primeira visita: os sons tocados antes de o modo offline ficar pronto também vão para o aparelho. */
export async function guardarSonsUsados() {
    await navigator.serviceWorker.ready
    const usados = performance.getEntriesByType('resource').map((r) => r.name)
    const sons = [...new Set(usados.filter((u) => /\/samples\/.+\.(webm|m4a)$/.test(u)))]
    if (!sons.length) return
    const cache = await caches.open(CACHE_SONS)
    for (const u of sons) if (!(await cache.match(u))) await cache.add(u)
}

export const useSonsOffline = () => ({ estado, feitos, total, conferir, baixar })

// #endregion
