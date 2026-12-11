import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Link previews need absolute image URLs. Vercel provides the live domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = domain ? `https://${domain}` : ''

export default defineConfig({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE__', site) },
  ],
  build: { chunkSizeWarningLimit: 1500 },
})
