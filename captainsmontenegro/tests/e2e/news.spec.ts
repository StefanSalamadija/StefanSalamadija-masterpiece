import { expect, test } from '@playwright/test';
import { PHONE, scrollWidth } from './helpers';

const cards = (page: import('@playwright/test').Page) => page.locator('main article.card');

test('the Montenegrin list pages 16 published stories as 12 + 4', async ({ page }) => {
  await page.goto('/vijesti');
  await expect(cards(page)).toHaveCount(12);
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', '/vijesti/2');
  await page.goto('/vijesti/2');
  await expect(cards(page)).toHaveCount(4);
});

test('a story without English never appears in English', async ({ page, request }) => {
  for (const path of ['/en/news', '/en/news/2']) {
    await page.goto(path);
    await expect(page.getByText('Okrugli sto')).toHaveCount(0);
    await expect(page.locator('a[href="/en/news/okrugli-sto"]')).toHaveCount(0);
  }
  expect((await request.get('/en/news/okrugli-sto')).status()).toBe(404);
});

test('the EN switch on an article follows its translation', async ({ page }) => {
  await page.goto('/vijesti/okrugli-sto');
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute('href', '/en/news');
  await page.goto('/vijesti/dan-pomoraca');
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute('href', '/en/news/dan-pomoraca');
});

test('drafts are never published', async ({ page, request }) => {
  for (const path of ['/vijesti', '/vijesti/2', '/']) {
    await page.goto(path);
    await expect(page.getByText('Nacrt vijesti')).toHaveCount(0);
  }
  expect((await request.get('/vijesti/nacrt')).status()).toBe(404);
});

test('a story without a photo shows the placeholder on the list', async ({ page }) => {
  await page.goto('/vijesti');
  const card = cards(page).filter({ hasText: 'Okrugli sto' });
  await expect(card.locator('[data-placeholder]')).toHaveCount(1);
});

for (const path of ['/vijesti', '/vijesti/dugi-naslov', '/en/news/dugi-naslov']) {
  test(`long words fit a 360px phone on ${path}`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);
    expect(await scrollWidth(page)).toBeLessThanOrEqual(PHONE.width);
  });
}

test('the English article shows its date in English', async ({ page }) => {
  await page.goto('/en/news/dan-pomoraca');
  await expect(page.locator('main time').first()).toHaveText('25 June 2026');
});

test('the gallery moves with its buttons', async ({ page }) => {
  await page.goto('/vijesti/dan-pomoraca');
  const track = page.locator('[data-gallery] .track');
  await expect(track.locator('img')).toHaveCount(2);
  await page.getByRole('button', { name: 'Sljedeća fotografija' }).click();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('an unquoted date from the CMS keeps its calendar day', async ({ page }) => {
  await page.goto('/en/news/skupstina');
  await expect(page.locator('main time').first()).toHaveText('28 November 2026');
});
