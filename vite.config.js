import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { LOGOS_POS, puntoDeVenta } from './vite.pos.js';

export default defineConfig({
  plugins: [puntoDeVenta(), react()],
  /* Los vectores de la marca del punto de venta que sí vinieron: quien pinta el logo sólo pide los que existen. */
  define: { __LOGOS__: JSON.stringify(LOGOS_POS) },
  build: {
    target: 'es2020',
    /* El manifiesto le dice a scripts/paginas-html.mjs qué trozo toca a cada ruta, para precargarlo en su HTML. */
    manifest: true,
    // three.js va en su propio trozo, detrás de un import dinámico.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react-dom|react|scheduler)\//.test(id)) return 'react-vendor';
          if (/node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//.test(id)) return 'motion';
          if (/node_modules\/three\//.test(id)) return 'three';
          return undefined;
        },
      },
    },
  },
});
