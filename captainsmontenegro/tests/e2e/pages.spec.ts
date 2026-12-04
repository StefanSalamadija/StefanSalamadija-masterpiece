import { expect, test } from '@playwright/test';
import { PHONE, scrollWidth } from './helpers';

const ME = 'Udruženje pomorskih kapetana Crne Gore';
const EN = 'Association of Master Mariners of Montenegro';
const routes: [string, string][] = [
  ['/', ME], ['/o-nama', ME], ['/za-pomorce', ME], ['/privatnost', ME],
  ['/en/', EN], ['/en/about', EN], ['/en/for-seafarers', EN], ['/en/privacy', EN],
];

for (const [path, name] of routes) {
  test(`${path} has one h1, the association name in its title, and fits a phone`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(new RegExp(name));
    await page.setViewportSize(PHONE);
    expect(await scrollWidth(page)).toBeLessThanOrEqual(PHONE.width);
  });
}

test('the Montenegrin home shows the three newest stories', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('main article.card');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText('Međunarodna konvencija');
});

test('the English home never shows an untranslated story', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('main article.card')).toHaveCount(3);
  await expect(page.getByText('Okrugli sto')).toHaveCount(0);
});

test('the hero call to action leads to membership in each language', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Postanite član' }).first()).toHaveAttribute('href', '/clanstvo');
  await page.goto('/en/');
  await expect(page.getByRole('link', { name: 'Become a member' }).first()).toHaveAttribute('href', '/en/membership');
});

test('about lists the board in order', async ({ page }) => {
  await page.goto('/o-nama');
  const people = page.locator('[data-board] [data-person]');
  await expect(people).toHaveCount(3);
  await expect(people.first()).toContainText('Ana Primjerović');
  await expect(people.first()).toContainText('Predsjednica');
});

test('for seafarers lists only links with an address, opening safely', async ({ page }) => {
  await page.goto('/za-pomorce');
  const links = page.locator('[data-links] a');
  await expect(links).toHaveCount(4);
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute('rel', 'noopener');
    expect(await a.getAttribute('target')).toBeNull();
  }
  await expect(page.getByText('Uprava pomorske sigurnosti')).toHaveCount(0);
});

for (const path of ['/', '/en/']) {
  test(`${path} shows the hero photo behind the headline, loaded early`, async ({ page }) => {
    await page.goto(path);
    const photo = page.locator('.hero img.hero-photo');
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute('src', /^\/uploads\/images\/.+\.jpg$/);
    await expect(photo).toHaveAttribute('alt', '');
    await expect(photo).toHaveAttribute('fetchpriority', 'high');
    expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.locator('.hero .scene')).toHaveCount(0);
  });
}
