import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { contrast, PHONE, scrollWidth } from './helpers';

const TEXT = 4.5;
const RING = 3;

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    for (const [path, form, send] of [['/kontakt', '#contact', 'Pošalji poruku'], ['/clanstvo', '#join', 'Pošalji pristupnicu']]) {
      test(`${path}: form labels, consent and the result message are readable`, async ({ page }) => {
        await page.goto(path);
        for (const label of await page.locator(`${form} label:not(.hp)`).all()) {
          expect(await contrast(label), await label.innerText()).toBeGreaterThanOrEqual(TEXT);
        }
        expect(await contrast(page.locator(`${form} input[name="name"]`))).toBeGreaterThanOrEqual(TEXT);
        await page.getByRole('button', { name: send }).click();
        const status = page.locator(`${form} [role="status"]`);
        await expect(status).not.toBeEmpty();
        expect(await contrast(status)).toBeGreaterThanOrEqual(TEXT);
      });
    }

    test('gold labels, dates and links are readable on every background', async ({ page }) => {
      await page.goto('/');
      for (const el of await page.locator('main .rule, main article.card time, main .more').all()) {
        expect(await contrast(el), await el.innerText()).toBeGreaterThanOrEqual(TEXT);
      }
      await page.goto('/vijesti/dan-pomoraca');
      for (const el of await page.locator('main .back, main time').all()) {
        expect(await contrast(el), await el.innerText()).toBeGreaterThanOrEqual(TEXT);
      }
    });

    test('the keyboard focus ring stands out on light and dark bands', async ({ page }) => {
      await page.goto('/');
      for (const sel of ['main .more', '.hero .btn.ghost', 'header .brand']) {
        const el = page.locator(sel).first();
        await el.focus();
        expect(await contrast(el, 'outlineColor'), sel).toBeGreaterThanOrEqual(RING);
      }
    });
  });
}

test('long unbroken document titles and link descriptions stay on a phone screen', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/o-nama');
  await expect(page.locator('[data-documents] li')).not.toHaveCount(0);
  expect(await scrollWidth(page)).toBeLessThanOrEqual(PHONE.width);
  await page.goto('/za-pomorce');
  await page.locator('[data-links] small').first().evaluate((el) => { el.textContent = 'https://www.example.org/' + 'pomorstvo-'.repeat(12); });
  expect(await scrollWidth(page)).toBeLessThanOrEqual(PHONE.width);
});

test('a membership form sent without a rank says so instead of guessing one', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route('**/api.web3forms.com/**', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { success: true } });
  });
  await page.goto('/clanstvo');
  await page.getByLabel(/Ime i prezime/).fill('Ana Test');
  await page.getByLabel(/E-mail/).fill('ana@example.me');
  await page.getByLabel(/Saglasan/).check();
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  await expect(page.locator('#join [role="status"]')).toContainText('Hvala');
  expect(body.rank).toBe('');
});

test('the form result area is in the accessibility tree before anything is sent', async ({ page }) => {
  await page.goto('/kontakt');
  const status = page.locator('#contact [role="status"]');
  await expect(status).toHaveAttribute('aria-live', 'polite');
  expect(await status.evaluate((el) => (el as HTMLElement).hidden || getComputedStyle(el).display === 'none')).toBe(false);
});

test('the header shows the association name from the admin panel', async ({ page }) => {
  const settings = JSON.parse(readFileSync('src/data/settings.json', 'utf8'));
  for (const [path, name] of [['/', settings.nameMe], ['/en/', settings.nameEn]]) {
    await page.goto(path);
    const text = (await page.locator('header .brand').innerText()).replace(/\s+/g, ' ').trim();
    expect(text).toBe(name);
  }
});
