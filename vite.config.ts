import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-kolaj/',
  server: {
    port: 5117,
    strictPort: true,
  },
  preview: {
    port: 5117,
  },
  plugins: [react(), tailwindcss()],
});
