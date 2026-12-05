import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // In dev the browser talks to the API through this proxy, so there is no port to keep in sync.
  // Point it elsewhere with VITE_PROXY_TARGET (default: the API started by `npm run dev:api`).
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = { '/api': { target: env.VITE_PROXY_TARGET || 'http://localhost:8080', changeOrigin: true } }
  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
