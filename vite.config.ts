import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { outDir: 'out', target: 'es2022', chunkSizeWarningLimit: 1200, rolldownOptions:{output:{codeSplitting:false}} }
})
