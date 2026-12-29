import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  optimizeDeps: {
    // Force pre-bundle these so the # in path doesn't block the dep scanner
    include: ['react', 'react-dom', 'pdf-lib', 'lucide-react'],
  },
  server: {
    fs: {
      strict: false,
    },
  },
})

