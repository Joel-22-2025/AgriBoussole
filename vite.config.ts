import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Cible du proxy de dev : backend local par défaut, ou backend en ligne
  // (VITE_DEV_PROXY_TARGET) pour contourner le CORS qui n'autorise que Vercel.
  const proxyTarget = env.VITE_DEV_PROXY_TARGET?.trim() || 'http://127.0.0.1:8000'

  return {
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'AgriBoussole — Orientation des entrepreneurs',
        short_name: 'AgriBoussole',
        description:
          "Orientation des entrepreneurs agri-agro vers les structures d'accompagnement (SAEI) au Bénin, au Sénégal et en Côte d'Ivoire.",
        lang: 'fr',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        theme_color: '#166534',
        background_color: '#f8faf9',
        categories: ['business', 'education', 'productivity'],
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/api\/(structures|villes)(\/|\?|$)/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-reference-data',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Filet de sécurité si VITE_API_URL est absent : les appels /api sont
    // transmis au backend au lieu de renvoyer un 404 du serveur Vite.
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: true,
      },
    },
  },
  build: {
    // Découpage des dépendances pour éviter un chunk initial > 500 kB.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          // Globe : fond de carte mondial et projection, chargés à la demande.
          if (id.includes('world-atlas') || id.includes('topojson') || id.includes('d3-geo')) return 'globe'
          if (id.includes('recharts') || id.includes('d3-')) return 'charts'
          if (id.includes('radix-ui') || id.includes('lucide-react') || id.includes('sonner')) {
            return 'ui-vendor'
          }
          if (id.includes('react') || id.includes('scheduler')) return 'react-vendor'
          return 'vendor'
        },
      },
    },
  },
  }
})
