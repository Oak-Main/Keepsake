import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false, // public/manifest.json is hand-authored and already linked in index.html
      workbox: {
        navigateFallback: '/index.html',
        // Only the app's own pages. Everything else goes to the server, which
        // adds a missing final slash to guide addresses, answers /privacy/ and
        // /terms/ (fleet-legal-pages), and says 404 for pages that don't exist.
        navigateFallbackAllowlist: [/^\/$/, /^\/(almanac|vault|calendar|heritage|capsules|export)\/?$/],
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
    }),
  ],
})
