import { expect, test } from '@playwright/test';

test('about hides the board section when no member is named', async ({ page }) => {
  const res = await page.goto('/o-nama');
  expect(res?.status()).toBe(200);
  await expect(page.locator('[data-board]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Uprava' })).toHaveCount(0);
});

test('about hides the documents section when there are none', async ({ page }) => {
  const res = await page.goto('/o-nama');
  expect(res?.status()).toBe(200);
  await expect(page.locator('[data-documents]')).toHaveCount(0);
});

test('without a hero photo the home shows the illustrated bay instead', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero .scene')).toHaveCount(1);
  await expect(page.locator('.hero img.hero-photo')).toHaveCount(0);
});
