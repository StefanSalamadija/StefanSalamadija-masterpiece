import type { Page } from '@playwright/test';

export const PHONE = { width: 360, height: 740 };

/** Width of the page's scrollable area; must not exceed the viewport. */
export async function scrollWidth(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth);
}
