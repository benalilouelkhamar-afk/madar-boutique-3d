import { defineConfig } from 'vite';
import { resolve } from 'path';
const pages = ['index', 'render', 'collection', 'produit', 'commande', 'apropos', 'contact', '404'];
export default defineConfig({
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, p + '.html')])) }, chunkSizeWarningLimit: 900 },
});
