import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rolldownOptions: {
      output: {
        // Libraries change less often than the app, so returning visitors keep them cached.
        codeSplitting: { groups: [{ name: 'libraries', test: /node_modules[\\/](react|react-dom|scheduler|gsap|@gsap|@lezer)[\\/]/ }] },
      },
    },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'], pool: 'threads' },
})
