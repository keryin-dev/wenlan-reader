import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { literaturePlugin } from './scripts/site-plugin.mjs'

export default defineConfig({
  plugins: [vue(), literaturePlugin()],
  build: { target: 'es2020', chunkSizeWarningLimit: 600 },
  server: { port: 4174 },
  preview: { port: 4174, strictPort: true },
})
