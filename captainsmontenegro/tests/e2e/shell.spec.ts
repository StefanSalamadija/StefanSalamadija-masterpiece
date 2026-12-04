import { expect, test } from '@playwright/test';
import { PHONE, scrollWidth } from './helpers';

test('Montenegrin and English homes declare their language', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'sr-Latn-ME');
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the EN switch on the Montenegrin home leads to the English home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/?$/);
});

for (const path of ['/', '/en/']) {
  test(`phone layout of ${path} fits 360px and the menu opens`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);
    expect(await scrollWidth(page)).toBeLessThanOrEqual(PHONE.width);
    const nav = page.locator('#main-nav');
    const menu = page.locator('.site-header .menu');
    await expect(menu).toBeVisible();
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(nav).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  });
}

test('an unknown address shows the 404 page with both home links', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stranica nije pronađena');
  await expect(page.locator('main a[href="/"]')).toBeVisible();
  await expect(page.locator('main a[href="/en/"]')).toBeVisible();
});
