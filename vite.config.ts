import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// مسیر نسبی تا سایت روی GitHub Pages هم درست باز شود
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
