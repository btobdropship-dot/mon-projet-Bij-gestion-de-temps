import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Build autonome (un seul fichier HTML) pour l'aperçu en ligne.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  define: { 'import.meta.env.VITE_APERCU': JSON.stringify('1') },
  build: { outDir: 'dist-apercu', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 },
});
