import type { Locator, Page } from '@playwright/test';

export const PHONE = { width: 360, height: 740 };

/** Width of the page's scrollable area; must not exceed the viewport. */
export async function scrollWidth(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

/**
 * WCAG contrast ratio between an element's text colour (or `prop`, e.g. outlineColor)
 * and the background it actually sits on: translucent layers are composited up to the
 * first opaque ancestor background.
 */
export async function contrast(locator: Locator, prop: 'color' | 'outlineColor' = 'color'): Promise<number> {
  return locator.evaluate((el, p) => {
    const parse = (c: string): number[] => {
      const srgb = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/);
      if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255, srgb[4] === undefined ? 1 : +srgb[4]];
      const m = c.match(/rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? \/? ?([\d.]+))?\)/);
      if (!m) throw new Error(`unparsed colour ${c}`);
      return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    };
    const layers: number[][] = [];
    for (let n: Element | null = el; n; n = n.parentElement) {
      const bg = parse(getComputedStyle(n).backgroundColor);
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] >= 1) break;
    }
    let base = [255, 255, 255];
    for (const [r, g, b, a] of layers.reverse()) base = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a)];
    const fgRaw = parse((getComputedStyle(el) as unknown as Record<string, string>)[p]);
    const fg = [0, 1, 2].map((i) => fgRaw[i] * fgRaw[3] + base[i] * (1 - fgRaw[3]));
    const lum = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [hi, lo] = [lum(fg), lum(base)].sort((a, b) => b - a);
    return (hi + 0.05) / (lo + 0.05);
  }, prop);
}
