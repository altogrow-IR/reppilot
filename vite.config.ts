import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = env.VITE_BASE_PATH || '/reppilot/'

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['app-icon.svg'],
        manifest: {
          name: 'RepPilot',
          short_name: 'RepPilot',
          description: '初心者向けNEXT方式トレーニング支援アプリ',
          theme_color: '#0d0d0f',
          background_color: '#0d0d0f',
          display: 'standalone',
          start_url: base,
          icons: [{ src: 'app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
        },
        workbox: {
          navigateFallback: 'index.html',
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        },
      }),
    ],
  }
})
