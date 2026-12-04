// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://captainsmontenegro.me',
  outDir: process.env.OUT_DIR ?? 'dist',
  // separate caches so the two e2e builds never share a content store
  cacheDir: process.env.OUT_DIR ? `./node_modules/.astro-${process.env.OUT_DIR}` : undefined,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
