import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
// Base path must match the GitHub repository name for subpath deployment
// e.g. https://kibelousova.github.io/cbt-diary/ → base: '/cbt-diary/'
export default defineConfig({
  base: '/cbt-diary/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
