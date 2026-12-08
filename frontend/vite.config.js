import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    // BrowserRouter requires root-relative assets and SPA fallback by default.
    // Deployments under a subpath can opt in with VITE_BASE_PATH.
    base: env.VITE_BASE_PATH || '/',
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
  }
})
