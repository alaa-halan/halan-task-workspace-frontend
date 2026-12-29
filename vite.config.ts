import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths allow the same build to work on GitHub Pages project URLs.
export default defineConfig({
  plugins: [react()],
  base: './',
});