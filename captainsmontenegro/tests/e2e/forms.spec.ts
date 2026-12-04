import { expect, test, type Page, type Request } from '@playwright/test';

const API = '**/api.web3forms.com/**';

async function fillJoin(page: Page) {
  await page.getByLabel(/Ime i prezime/).fill('Ana Test');
  await page.getByLabel(/E-mail/).fill('ana@example.me');
  await page.getByLabel(/Saglasan/).check();
}

function track(page: Page): Request[] {
  const seen: Request[] = [];
  page.on('request', (r) => { if (r.url().includes('api.web3forms.com')) seen.push(r); });
  return seen;
}

test('an empty membership form is not sent and marks the name', async ({ page }) => {
  const sent = track(page);
  await page.goto('/clanstvo');
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  await expect(page.locator('#join [role="status"]')).toContainText('Molimo');
  await expect(page.locator('#join [name="name"]')).toHaveAttribute('aria-invalid', 'true');
  expect(sent).toHaveLength(0);
});

test('a valid membership form is delivered and cleared', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route(API, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { success: true } });
  });
  await page.goto('/clanstvo');
  await fillJoin(page);
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  await expect(page.locator('#join [role="status"]')).toContainText('Hvala');
  expect(body.access_key).toBe('test-key');
  expect(body.name).toBe('Ana Test');
  expect(body.email).toBe('ana@example.me');
  expect(body.jezik).toBe('me');
  await expect(page.locator('#join [name="name"]')).toHaveValue('');
});

test('a refused delivery shows an error, never success', async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 400, json: { success: false } }));
  await page.goto('/clanstvo');
  await fillJoin(page);
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  const status = page.locator('#join [role="status"]');
  await expect(status).toContainText('nije poslata');
  await expect(status).not.toContainText('Hvala');
});

test('a network failure shows an error with the association e-mail', async ({ page }) => {
  await page.route(API, (route) => route.abort());
  await page.goto('/clanstvo');
  await fillJoin(page);
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  await expect(page.locator('#join [role="status"]')).toContainText('test@example.com');
});

test('a double click sends one application', async ({ page }) => {
  const sent = track(page);
  await page.route(API, async (route) => {
    await new Promise((r) => setTimeout(r, 500));
    await route.fulfill({ json: { success: true } });
  });
  await page.goto('/clanstvo');
  await fillJoin(page);
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).dblclick();
  await expect(page.locator('#join [role="status"]')).toContainText('Hvala');
  expect(sent).toHaveLength(1);
});

test('the English contact form answers in English', async ({ page }) => {
  let body: Record<string, string> = {};
  await page.route(API, async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ json: { success: true } });
  });
  await page.goto('/en/contact');
  await page.getByLabel(/Full name/).fill('John Test');
  await page.getByLabel(/E-mail/).fill('john@example.com');
  await page.getByLabel(/Message/).fill('Hello');
  await page.getByLabel(/I agree/).check();
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#contact [role="status"]')).toContainText('Thank you');
  expect(body.jezik).toBe('en');
  expect(body.subject).toBe('Poruka sa sajta — John Test');
});

test('the membership page offers the steps and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/en/membership');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.steps li')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
