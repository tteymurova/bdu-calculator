import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { siteSeo } from './scripts/site-seo.mjs'

// https://vite.dev/config/
export default defineConfig(({ command, isSsrBuild, mode }) => ({
  appType: 'mpa',
  plugins: [
    react(),
    !isSsrBuild && siteSeo(loadEnv(mode, process.cwd(), ['SITE_', 'GOOGLE_SITE_']), command === 'build'),
  ],
}))
