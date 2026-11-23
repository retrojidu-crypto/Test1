import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function copyStaticAssetsPlugin() {
  return {
    name: 'copy-static-images',
    closeBundle() {
      const nojekyllSrc = path.resolve(__dirname, '.nojekyll');
      const nojekyllDest = path.resolve(__dirname, 'dist/.nojekyll');
      if (fs.existsSync(nojekyllSrc)) {
        fs.copyFileSync(nojekyllSrc, nojekyllDest);
      }
      const faviconSrc = path.resolve(__dirname, 'favicon.svg');
      const faviconDest = path.resolve(__dirname, 'dist/favicon.svg');
      if (fs.existsSync(faviconSrc)) {
        fs.copyFileSync(faviconSrc, faviconDest);
      }
    },
  };
}

function cleanUrlsDevPlugin() {
  const routeRewrites = {
    '/quote': '/quote.html',
    '/quotes': '/quote.html',
    '/gallery': '/gallery.html',
    '/journal': '/journal.html',
    '/blog': '/journal.html',
  };
  return {
    name: 'clean-urls-dev',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url) {
          const [pathname, search] = req.url.split('?');
          const normalized = pathname.replace(/\/+$/, '') || '/';
          if (routeRewrites[normalized]) {
            req.url = search ? `${routeRewrites[normalized]}?${search}` : routeRewrites[normalized];
          }
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [tailwindcss(), cleanUrlsDevPlugin(), copyStaticAssetsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          quote: path.resolve(__dirname, 'quote.html'),
          gallery: path.resolve(__dirname, 'gallery.html'),
          journal: path.resolve(__dirname, 'journal.html'),
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
