import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import contactApiPlugin from './api'

export default defineConfig({
  plugins: [react(), tailwindcss(), contactApiPlugin()],
  server: {
    host: true,
    allowedHosts: true,
  },
})
