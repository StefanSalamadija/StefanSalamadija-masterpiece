// What Pages CMS writes when an editor clears a field: the key disappears. None of it may stop the build.
import { describe, expect, test } from 'vitest';
import { brandLines, PageDocSchema, parseBoard, parseDocuments, parseLinks } from '../../src/lib/data';
import { NewsSchema, toNewsItem } from '../../src/lib/news-schema';
import { uniqueSlugs } from '../../src/lib/news';

const base = { date: '2026-06-25', title: 'Dan pomoraca', summary: 'Proslava.' };

describe('news as the CMS saves it', () => {
  test('a translation with only a title counts as no translation', () => {
    const d = NewsSchema.parse({ ...base, en: { title: 'Day of the Seafarer' } });
    expect(toNewsItem('x', d, '').en).toBeUndefined();
  });
  test('a complete translation is kept', () => {
    const d = NewsSchema.parse({ ...base, en: { title: 'Day', summary: 'Celebration.' } });
    expect(toNewsItem('x', d, '').en).toEqual({ title: 'Day', summary: 'Celebration.', body: '' });
  });
  test('a cover photo without a description is described by the title', () => {
    const d = NewsSchema.parse({ ...base, image: '/uploads/images/a.jpg' });
    expect(toNewsItem('x', d, '').imageAlt).toBe('Dan pomoraca');
  });
  test('gallery rows without a photo are dropped, not fatal', () => {
    const d = NewsSchema.parse({ ...base, gallery: [{ alt: 'Opis' }, { src: '/uploads/images/b.jpg' }] });
    expect(d.gallery).toEqual([{ src: '/uploads/images/b.jpg', alt: '' }]);
  });
  test('an over-long summary is not fatal', () => {
    expect(NewsSchema.safeParse({ ...base, summary: 'a'.repeat(400) }).success).toBe(true);
  });
});

describe('page texts and lists as the CMS saves them', () => {
  test('a cleared English title, a goal without an icon and missing goal texts parse', () => {
    const doc = PageDocSchema.parse({
      me: { title: 'Naslov' }, en: {},
      goals: [{ titleMe: 'Cilj' }], steps: [{ titleMe: 'Korak' }],
    });
    expect(doc.en.title).toBe('');
    expect(doc.goals?.[0].icon).toBe('flag');
    expect(doc.steps?.[0].textMe).toBe('');
  });
  test('emptied lists parse as empty', () => {
    expect(parseBoard({})).toEqual([]);
    expect(parseDocuments({})).toEqual([]);
    expect(parseLinks({})).toEqual([]);
  });
  test('a board member without an order goes last', () => {
    const board = parseBoard({ members: [{ name: 'Bez reda' }, { name: 'Prvi', order: 1 }] });
    expect(board.map((m) => m.name)).toEqual(['Prvi', 'Bez reda']);
  });
  test('documents and links without a name are dropped', () => {
    expect(parseDocuments({ items: [{ file: '/uploads/docs/a.pdf' }] })).toEqual([]);
    expect(parseLinks({ items: [{ url: 'https://a.org' }] })).toEqual([]);
  });
});

describe('uniqueSlugs', () => {
  test('a yearly story with the same title gets its own address; the oldest keeps the plain one', () => {
    expect(uniqueSlugs(['2027-06-25-dan-pomoraca', '2026-06-25-dan-pomoraca', '2026-03-01-skupstina'])).toEqual({
      '2026-03-01-skupstina': 'skupstina',
      '2026-06-25-dan-pomoraca': 'dan-pomoraca',
      '2027-06-25-dan-pomoraca': 'dan-pomoraca-2027',
    });
  });
  test('same title twice in one year falls back to the full date, then a counter', () => {
    const s = uniqueSlugs(['2026-01-10-vijest', '2026-05-10-vijest', '2026-05-10-vijest-1', '2026-05-10-vijest.md']);
    expect(new Set(Object.values(s)).size).toBe(4);
    expect(s['2026-05-10-vijest']).toBe('vijest-2026-05-10');
  });
  test('a title with no usable letters uses the date', () => {
    expect(uniqueSlugs(['2026-05-10-'])).toEqual({ '2026-05-10-': '2026-05-10' });
  });
});

describe('brandLines', () => {
  test('puts the last two words of the name on the second line', () => {
    expect(brandLines('Udruženje pomorskih kapetana Crne Gore')).toEqual(['Udruženje pomorskih kapetana', 'Crne Gore']);
    expect(brandLines('Association of Master Mariners of Montenegro')).toEqual(['Association of Master Mariners', 'of Montenegro']);
  });
  test('keeps a short name on one line', () => {
    expect(brandLines('Kapetani CG')).toEqual(['Kapetani CG', '']);
  });
});
