// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://captainsmontenegro.me',
  outDir: process.env.OUT_DIR ?? 'dist',
  // separate caches so the two e2e builds never share a content store
  cacheDir: process.env.OUT_DIR ? `./node_modules/.astro-${process.env.OUT_DIR}` : undefined,
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  integrations: [
    sitemap({
      // leave out the 404 page and news list pages after the first
      // the English home is served at /en/ (a folder index), like canonical links
      serialize: (item) => (item.url.endsWith('/en') ? { ...item, url: `${item.url}/` } : item),
      filter: (page) => !/\/404(\.html)?\/?$/.test(page) && !/\/(vijesti|en\/news)\/\d+\/?$/.test(page),
    }),
  ],
});
