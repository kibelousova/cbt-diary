import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import path from 'path'

// https://vite.dev/config/
// Base path must match the GitHub repository name for subpath deployment
// e.g. https://kibelousova.github.io/cbt-diary/ → base: '/cbt-diary/'
export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    const { VITE_SUPABASE_PUBLISHABLE_KEY: key } = loadEnv(mode, process.cwd(), 'VITE_')
    if (!key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
      throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must contain a Supabase publishable key (sb_publishable_…).')
    }
  }

  return {
    base: '/cbt-diary/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
