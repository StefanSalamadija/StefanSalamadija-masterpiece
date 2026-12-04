import type { Lang } from '../i18n/routes';

export type NewsText = { title: string; summary: string; body: string };
export type NewsItem = {
  slug: string;
  date: string;
  featured: boolean;
  image?: string;
  imageAlt: string;
  gallery: { src: string; alt: string }[];
  me: NewsText;
  en?: NewsText;
};

export function slugFromId(id: string): string {
  return id.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

/**
 * One address per story. The oldest story with a title keeps the plain slug; a later one gets the
 * year (dan-pomoraca-2027), or the full date when its year is taken too, then a counter.
 */
export function uniqueSlugs(ids: string[]): Record<string, string> {
  const sorted = [...ids].sort();
  const dateOf = (id: string) => id.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
  const groups = new Map<string, string[]>();
  for (const id of sorted) groups.set(slugFromId(id), [...(groups.get(slugFromId(id)) ?? []), id]);
  const used = new Set<string>();
  const out: Record<string, string> = {};
  for (const id of sorted) {
    const base = slugFromId(id);
    const date = dateOf(id);
    const group = groups.get(base)!;
    const sameYear = group.filter((g) => dateOf(g).slice(0, 4) === date.slice(0, 4)).length > 1;
    const first = !base ? date || 'vijest' : group[0] === id ? base : sameYear ? `${base}-${date}` : `${base}-${date.slice(0, 4)}`;
    let slug = first;
    for (let n = 2; used.has(slug); n++) slug = `${first}-${n}`;
    used.add(slug);
    out[id] = slug;
  }
  return out;
}

/** Newest first; on the same day featured items come first. */
export function sortNews(items: NewsItem[]): NewsItem[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date) || Number(b.featured) - Number(a.featured));
}

export function newsFor(items: NewsItem[], lang: Lang): NewsItem[] {
  return lang === 'en' ? items.filter((i) => i.en) : items;
}

export const newsText = (item: NewsItem, lang: Lang): NewsText => (lang === 'en' && item.en ? item.en : item.me);

/** Date-only strings are calendar days: build a local date so no timezone shifts the day. */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'sr-Latn-ME', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

/**
 * News dates are calendar days stored as YYYY-MM-DD. A CMS may save them unquoted, which YAML
 * parses into a Date at UTC midnight; read the UTC parts back so the day never shifts.
 */
export function normalizeDate(value: string | Date): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  throw new Error(`date must be YYYY-MM-DD, got ${String(value)}`);
}
