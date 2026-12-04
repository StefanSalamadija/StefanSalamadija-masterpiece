import { describe, expect, test } from 'vitest';
import { formatDate, newsFor, slugFromId, sortNews, type NewsItem } from '../../src/lib/news';

const item = (slug: string, date: string, withEn: boolean, featured = false): NewsItem => ({
  slug, date, featured, imageAlt: '', gallery: [],
  me: { title: slug, summary: 's', body: '' },
  ...(withEn ? { en: { title: slug, summary: 's', body: '' } } : {}),
});

describe('slugFromId', () => {
  test('strips the date prefix and extension', () => {
    expect(slugFromId('2026-06-25-dan-pomoraca.md')).toBe('dan-pomoraca');
    expect(slugFromId('2026-06-25-dan-pomoraca')).toBe('dan-pomoraca');
    expect(slugFromId('bez-datuma')).toBe('bez-datuma');
  });
});

describe('formatDate', () => {
  test('keeps the calendar day in a timezone west of UTC', () => {
    expect(process.env.TZ).toBe('America/Los_Angeles');
    expect(formatDate('2026-06-25', 'en')).toBe('25 June 2026');
    const me = formatDate('2026-06-25', 'me');
    expect(me).toContain('25.');
    expect(me).toContain('jun');
  });
});

describe('newsFor', () => {
  test('English keeps only translated items', () => {
    const items = [item('a', '2026-01-02', true), item('b', '2026-01-01', false)];
    expect(newsFor(items, 'en').map((x) => x.slug)).toEqual(['a']);
    expect(newsFor(items, 'me').map((x) => x.slug)).toEqual(['a', 'b']);
  });
});

describe('sortNews', () => {
  test('newest first, featured first on the same day', () => {
    const items = [item('old', '2026-01-01', true), item('plain', '2026-02-01', true), item('star', '2026-02-01', true, true)];
    expect(sortNews(items).map((x) => x.slug)).toEqual(['star', 'plain', 'old']);
  });
});

import { normalizeDate } from '../../src/lib/news';

describe('normalizeDate', () => {
  test('accepts a quoted date string as it is', () => {
    expect(normalizeDate('2026-06-25')).toBe('2026-06-25');
  });
  test('turns an unquoted YAML date (parsed as UTC midnight) back into its calendar day', () => {
    expect(normalizeDate(new Date(Date.UTC(2026, 5, 25)))).toBe('2026-06-25');
  });
  test('rejects anything else', () => {
    expect(() => normalizeDate('25.06.2026')).toThrow();
  });
});
