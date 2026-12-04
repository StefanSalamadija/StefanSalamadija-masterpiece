import { describe, expect, test } from 'vitest';
import {
  BoardSchema, getPage, getSettings, localize, parseBoard, parseDocuments, parseLinks,
} from '../../src/lib/data';
import { renderMd } from '../../src/lib/markdown';

const member = (name: string, order: number) => ({ name, roleMe: 'Uloga', roleEn: 'Role', order });

describe('settings', () => {
  test('carries the official Montenegrin name', () => {
    expect(getSettings().nameMe).toBe('Udruženje pomorskih kapetana Crne Gore');
  });
});

describe('board', () => {
  test('rejects a member without an order', () => {
    expect(BoardSchema.safeParse({ members: [{ name: 'A', roleMe: 'x', roleEn: 'y' }] }).success).toBe(false);
  });
  test('drops unnamed members and sorts by order', () => {
    const board = parseBoard({ members: [member('', 1), member('B', 2), member('A', 1)] });
    expect(board.map((m) => m.name)).toEqual(['A', 'B']);
  });
  test('names the file when the data is invalid', () => {
    expect(() => parseBoard({ members: 'x' })).toThrow(/board\.json/);
  });
});

describe('links and documents', () => {
  test('drops links that are not https', () => {
    expect(parseLinks({ items: [{ name: 'x', descMe: '', descEn: '', url: 'http://a' }] })).toEqual([]);
  });
  test('drops documents without a file', () => {
    expect(parseDocuments({ items: [{ titleMe: 'Statut', titleEn: 'Statute', file: '' }] })).toEqual([]);
  });
});

describe('localize', () => {
  test('falls back to Montenegrin when the English text is empty', () => {
    expect(localize({ titleMe: 'Cilj', titleEn: '' }, 'en', 'title')).toBe('Cilj');
    expect(localize({ titleMe: 'Cilj', titleEn: 'Aim' }, 'en', 'title')).toBe('Aim');
    expect(localize({ titleMe: 'Cilj', titleEn: 'Aim' }, 'me', 'title')).toBe('Cilj');
  });
});

describe('pages', () => {
  test('every page text has a Montenegrin title', () => {
    for (const id of ['home', 'about', 'membership', 'seafarers', 'contact', 'privacy'] as const) {
      expect(getPage(id).me.title.length).toBeGreaterThan(0);
    }
  });
  test('home has four goals and membership has steps', () => {
    expect(getPage('home').goals).toHaveLength(4);
    expect(getPage('membership').steps?.length).toBeGreaterThan(0);
  });
});

describe('renderMd', () => {
  test('renders bold text and line breaks', () => {
    expect(renderMd('**a**\nb')).toBe('<p><strong>a</strong><br>b</p>\n');
  });
});
