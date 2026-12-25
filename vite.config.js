import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
const single = process.env.SINGLE === '1';
const stand = new Date().toLocaleString('de-CH', { timeZone: 'Europe/Zurich', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');
export default defineConfig({ base: './', define: { __STAND__: JSON.stringify(stand) }, plugins: single ? [viteSingleFile()] : [], build: { outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 2500, assetsInlineLimit: single ? 1e8 : 4096 } });
