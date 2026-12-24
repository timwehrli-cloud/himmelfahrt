import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
const single = process.env.SINGLE === '1';
export default defineConfig({ base: './', plugins: single ? [viteSingleFile()] : [], build: { outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 2500, assetsInlineLimit: single ? 1e8 : 4096 } });
