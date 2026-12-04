import { describe, expect, test } from 'vitest';
import { altPath, newsPath, pathFor } from '../../src/i18n/routes';
import { t } from '../../src/i18n/ui';

describe('pathFor', () => {
  test('maps pages to Montenegrin and English paths', () => {
    expect(pathFor('about', 'me')).toBe('/o-nama');
    expect(pathFor('about', 'en')).toBe('/en/about');
    expect(pathFor('home', 'me')).toBe('/');
    expect(pathFor('home', 'en')).toBe('/en/');
  });
  test('newsPath builds article paths in both languages', () => {
    expect(newsPath('dan-pomoraca', 'me')).toBe('/vijesti/dan-pomoraca');
    expect(newsPath('dan-pomoraca', 'en')).toBe('/en/news/dan-pomoraca');
  });
});

describe('altPath', () => {
  test('maps a page to the same page in the other language', () => {
    expect(altPath('/clanstvo', 'en')).toBe('/en/membership');
    expect(altPath('/en/for-seafarers/', 'me')).toBe('/za-pomorce');
    expect(altPath('/', 'en')).toBe('/en/');
    expect(altPath('/en/', 'me')).toBe('/');
  });
  test('keeps the page number of a news list', () => {
    expect(altPath('/vijesti/2', 'en')).toBe('/en/news/2');
  });
  test('maps an article only when it has a translation', () => {
    expect(altPath('/vijesti/dan-pomoraca', 'en', { newsHasEn: true })).toBe('/en/news/dan-pomoraca');
    expect(altPath('/vijesti/dan-pomoraca', 'en', { newsHasEn: false })).toBe('/en/news');
  });
  test('sends unknown paths to the home page', () => {
    expect(altPath('/nepoznato', 'en')).toBe('/en/');
  });
});

describe('t', () => {
  test('returns UI strings per language', () => {
    expect(t('en', 'nav.about')).toBe('About');
    expect(t('me', 'nav.about')).toBe('O nama');
  });
});
