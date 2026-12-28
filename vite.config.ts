import { readFileSync } from 'node:fs'
import { defineConfig, type Connect, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// #region PWA: app instalável e offline (precache do app + cache dos samples)
const pwa = VitePWA({
    registerType: 'autoUpdate',
    // Registro feito em main.ts, com tratamento de falha (navegadores que bloqueiam SW)
    injectRegister: false,
    includeAssets: ['favicon.svg', 'icone.svg', 'apple-touch-icon.png'],
    manifest: {
        name: 'Roda — escola de violão e guitarra',
        short_name: 'Roda — escola de violão e guitarra',
        description: 'Guitarra e teoria musical: acordes, escalas, lições e treino.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#120e0b',
        theme_color: '#120e0b',
        icons: [
            { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            { src: 'icone.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
    },
    workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
            {
                // Samples gravados do próprio site: cache só do que o aluno usou (fora do precache)
                urlPattern: /\/samples\/.+\.(webm|m4a)$/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'samples-locais',
                    expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 365 },
                    cacheableResponse: { statuses: [0, 200] },
                },
            },
            {
                // Samples de instrumento (soundfonts): mudam raramente
                urlPattern: /^https:\/\/gleitz\.github\.io\/midi-js-soundfonts\//,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'samples-instrumentos',
                    expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 365 },
                    cacheableResponse: { statuses: [0, 200] },
                },
            },
        ],
    },
})
// #endregion

// #region Licença dos samples: página HTML com charset utf-8 (o .txt pode vir sem charset do servidor)
const LICENCA_TXT = 'public/samples/LICENSE-SAMPLES.txt'
const LICENCA_HTML = 'samples/LICENSE-SAMPLES.html'
const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const paginaLicenca = () =>
    '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Licenças dos samples</title>' +
    '<style>body{margin:1rem;font:14px/1.5 ui-monospace,monospace}pre{white-space:pre-wrap}</style></head>' +
    `<body><pre>${escapar(readFileSync(LICENCA_TXT, 'utf8').replace(/^\uFEFF/, ''))}</pre></body></html>`
// Dev e preview: entrega a página e põe charset no .txt
const servirLicenca: Connect.NextHandleFunction = (req, res, next) => {
    const url = req.url?.split('?')[0] ?? ''
    if (url.endsWith(`/${LICENCA_HTML}`)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(paginaLicenca())
        return
    }
    if (url.endsWith('/samples/LICENSE-SAMPLES.txt')) res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    next()
}
const licenca: Plugin = {
    name: 'licenca-samples',
    configureServer: (server) => void server.middlewares.use(servirLicenca),
    configurePreviewServer: (server) => void server.middlewares.use(servirLicenca),
    generateBundle() {
        this.emitFile({ type: 'asset', fileName: LICENCA_HTML, source: paginaLicenca() })
    },
}
// #endregion

// https://vite.dev/config/
export default defineConfig({
    base: './',
    plugins: [vue(), tailwindcss(), pwa, licenca],
})
