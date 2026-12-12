import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-bootstrap', 'react-router'],
  },
  server: {
    port: 5173,
    strictPort: true,
    open: true,
  },
})
