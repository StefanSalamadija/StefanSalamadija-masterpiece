import { expect, test } from '@playwright/test';

test('the bare build serves the home page', async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
});
