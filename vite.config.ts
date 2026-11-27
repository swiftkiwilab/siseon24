import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Relative base so the build works both at / (dev) and /siseon24/ (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
})
