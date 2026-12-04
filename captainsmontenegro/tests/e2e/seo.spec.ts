import { expect, test } from '@playwright/test';

const SITE = 'https://captainsmontenegro.me';

test('pages declare their language alternates', async ({ page }) => {
  await page.goto('/o-nama');
  await expect(page.locator('link[rel=alternate][hreflang="sr-ME"]')).toHaveAttribute('href', `${SITE}/o-nama`);
  await expect(page.locator('link[rel=alternate][hreflang="en"]')).toHaveAttribute('href', `${SITE}/en/about`);
  await expect(page.locator('link[rel=alternate][hreflang="x-default"]')).toHaveAttribute('href', `${SITE}/o-nama`);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${SITE}/o-nama`);
});

test('an untranslated article has no English alternate', async ({ page }) => {
  await page.goto('/vijesti/okrugli-sto');
  await expect(page.locator('link[rel=alternate][hreflang="en"]')).toHaveCount(0);
});

test('a story with a photo shares that photo, other pages the default', async ({ page }) => {
  await page.goto('/vijesti/dan-pomoraca');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/uploads/images/fixture.jpg`);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await page.goto('/kontakt');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/og-default.png`);
});

test('the sitemap lists pages but not untranslated English articles', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  const xml = await (await request.get('/sitemap-0.xml')).text();
  expect(xml).toContain(`<loc>${SITE}/o-nama</loc>`);
  expect(xml).toContain(`<loc>${SITE}/en/</loc>`);
  expect(xml).toContain(`${SITE}/en/news/dan-pomoraca`);
  expect(xml).not.toContain('/en/news/okrugli-sto');
  expect(xml).not.toContain('404');
});

test('robots.txt points to the sitemap', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  expect(txt).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});

test('the 404 page is not indexed', async ({ page }) => {
  await page.goto('/nema-ove-strane');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
});
