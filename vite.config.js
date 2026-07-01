import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so the build works whether served from
  // root (local preview) or a sub-path (GitHub Pages project site).
  base: './',
  plugins: [react()],
})
