import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/seed-simulator/',
  plugins: [react()],
  optimizeDeps: {
    include: ['katex', 'mathjs', 'three']
  }
})
