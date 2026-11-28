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
      ['.nojekyll', 'favicon.svg', '404.html'].forEach((file) => {
        const src = path.resolve(__dirname, file);
        const dest = path.resolve(__dirname, 'dist', file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      });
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
    '/404': '/404.html',
  };
  const validExactRoutes = new Set([
    '/',
    '/index.html',
    '/quote.html',
    '/quotes.html',
    '/gallery.html',
    '/journal.html',
    '/blog.html',
    '/404.html',
    ...Object.keys(routeRewrites),
  ]);
  return {
    name: 'clean-urls-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url && req.method === 'GET') {
          const [pathname, search] = req.url.split('?');
          const normalized = pathname.replace(/\/+$/, '') || '/';
          if (routeRewrites[normalized]) {
            req.url = search ? `${routeRewrites[normalized]}?${search}` : routeRewrites[normalized];
          } else if (
            !validExactRoutes.has(normalized) &&
            !pathname.startsWith('/@') &&
            !pathname.startsWith('/src/') &&
            !pathname.startsWith('/node_modules/') &&
            !/\.[a-z0-9]+$/i.test(pathname)
          ) {
            const notFoundPath = path.resolve(__dirname, '404.html');
            if (fs.existsSync(notFoundPath)) {
              res.statusCode = 404;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(fs.readFileSync(notFoundPath, 'utf8'));
              return;
            }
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
