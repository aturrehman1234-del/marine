import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative URLs so the same build works on GitHub Pages (/repo/), on a custom
  // domain, or opened from any subfolder. No hard-coded repo name.
  base: './',
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 4096,
    modulePreload: false,
    reportCompressedSize: true,
  },
});
