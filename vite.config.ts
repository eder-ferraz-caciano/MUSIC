import { defineConfig } from 'vite'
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

// https://vite.dev/config/
export default defineConfig({
    base: './',
    plugins: [vue(), tailwindcss(), pwa],
})
