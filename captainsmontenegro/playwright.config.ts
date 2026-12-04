import { defineConfig, devices } from '@playwright/test';

const server = (outDir: string, port: number, env: Record<string, string>) => ({
  command: `npm run build && mkdir -p ${outDir}/uploads && cp -r tests/fixtures/uploads/. ${outDir}/uploads/ && npx astro preview --port ${port} --ignore-lock`,
  port,
  timeout: 180_000,
  reuseExistingServer: !process.env.CI,
  env: { OUT_DIR: outDir, NEWS_DIR: 'tests/fixtures/news', ...env },
});

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], deviceScaleFactor: 1 },
  projects: [
    {
      name: 'full',
      testIgnore: /\.bare\.spec\.ts$/,
      use: { baseURL: 'http://localhost:4321' },
    },
    {
      name: 'bare',
      testMatch: /\.bare\.spec\.ts$/,
      use: { baseURL: 'http://localhost:4322' },
    },
  ],
  webServer: [
    server('dist-full', 4321, { BOARD_FIXTURE: '1', PUBLIC_FORM_KEY_OVERRIDE: 'test-key', HERO_FIXTURE: '/uploads/images/fixture.jpg', DOCS_FIXTURE: '1' }),
    server('dist-bare', 4322, { HERO_FIXTURE: 'none' }),
  ],
});
