import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Unique id of this build: the open dashboard compares it with /version.json to offer a reload.
const BUILD_ID = Date.now().toString(36)

/** Emits /version.json next to index.html. */
const versionFile = (): Plugin => ({
  name: 'zuri-version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), versionFile()],
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    port: 5173,
    proxy: { '/api': { target: process.env.API_URL ?? 'http://localhost:8787', changeOrigin: false } },
  },
  // Le chunk d'entrée (~155 Ko gzip) = react-dom + react-router + zod + react-query ; les écrans sont chargés à la demande.
  build: { target: 'es2022', chunkSizeWarningLimit: 560 },
})
