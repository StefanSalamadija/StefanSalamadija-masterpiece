import { expect, test } from '@playwright/test';

test('without a form key the form says it is not active and sends nothing', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => { if (r.url().includes('api.web3forms.com')) sent.push(r.url()); });
  await page.goto('/clanstvo');
  await page.getByLabel(/Ime i prezime/).fill('Ana Test');
  await page.getByLabel(/E-mail/).fill('ana@example.me');
  await page.getByLabel(/Saglasan/).check();
  await page.getByRole('button', { name: 'Pošalji pristupnicu' }).click();
  await expect(page.locator('#join [role="status"]')).toContainText('još nije aktivna');
  expect(sent).toHaveLength(0);
});

test('the contact page shows no empty contact rows', async ({ page }) => {
  const res = await page.goto('/kontakt');
  expect(res?.status()).toBe(200);
  await expect(page.locator('main dl dd:empty')).toHaveCount(0);
  await expect(page.locator('main dl dt', { hasText: 'Adresa' })).toHaveCount(0);
  await expect(page.locator('main dl dt', { hasText: 'Telefon' })).toHaveCount(0);
});
