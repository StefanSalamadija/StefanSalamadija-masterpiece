import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import {
  BoardMemberSchema, DocItemSchema, GoalSchema, LinkItemSchema, PageDocSchema, PageTextSchema, SettingsSchema, StepSchema,
} from '../../src/lib/data';

type Field = { name: string; type: string; required?: boolean; hidden?: boolean; list?: unknown; fields?: Field[] };
type Entry = { name: string; type: string; path: string; fields: Field[]; items?: Entry[] };
const config = parse(readFileSync('.pages.yml', 'utf8')) as { media: { input: string; output: string }; content: Entry[] };
const flat = (list: Entry[]): Entry[] => list.flatMap((e) => (e.type === 'group' ? flat(e.items ?? []) : [e]));
const entries = flat(config.content);
const entry = (name: string) => entries.find((e) => e.name === name)!;
const names = (fields: Field[]) => fields.map((f) => f.name).sort();
const keys = (schema: { shape: Record<string, unknown> }) => Object.keys(schema.shape).sort();
const NEWS_KEYS = ['date', 'draft', 'featured', 'title', 'summary', 'image', 'imageAlt', 'gallery', 'en', 'body'];

describe('.pages.yml', () => {
  test('media uploads go to public/uploads and are referenced as /uploads', () => {
    expect(config.media).toEqual({ input: 'public/uploads', output: '/uploads' });
    expect(existsSync('public/uploads')).toBe(true);
  });

  test('every content path exists', () => {
    expect(entries.length).toBe(11);
    for (const e of entries) expect(existsSync(e.path), e.path).toBe(true);
  });

  test('news fields match the news schema and the essentials are required', () => {
    const news = entry('news');
    expect(news.type).toBe('collection');
    expect(news.path).toBe('src/content/news');
    for (const f of news.fields) expect(NEWS_KEYS).toContain(f.name);
    for (const name of ['title', 'date', 'summary']) expect(news.fields.find((f) => f.name === name)?.required).toBe(true);
    const en = news.fields.find((f) => f.name === 'en')!;
    expect(names(en.fields!)).toEqual(['body', 'summary', 'title']);
    const gallery = news.fields.find((f) => f.name === 'gallery')!;
    expect(gallery.list).toBeTruthy();
    expect(names(gallery.fields!)).toEqual(['alt', 'src']);
  });

  test('settings keep every key, with the technical keys hidden', () => {
    const settings = entry('settings');
    expect(names(settings.fields)).toEqual(keys(SettingsSchema));
    for (const name of ['web3formsKey', 'cfAnalyticsToken']) {
      expect(settings.fields.find((f) => f.name === name)?.hidden).toBe(true);
    }
  });

  test('lists mirror their schemas', () => {
    const list = (entryName: string, field: string) => entry(entryName).fields.find((f) => f.name === field)!;
    expect(names(list('board', 'members').fields!)).toEqual(keys(BoardMemberSchema));
    expect(names(list('documents', 'items').fields!)).toEqual(keys(DocItemSchema));
    expect(names(list('links', 'items').fields!)).toEqual(keys(LinkItemSchema));
  });

  test('each page text file mirrors the page schema', () => {
    for (const id of ['home', 'about', 'membership', 'seafarers', 'contact', 'privacy']) {
      const e = entry(`page-${id}`);
      expect(e.path).toBe(`src/data/pages/${id}.json`);
      const raw = JSON.parse(readFileSync(e.path, 'utf8'));
      expect(names(e.fields)).toEqual(Object.keys(raw).sort());
      for (const lang of ['me', 'en']) expect(names(e.fields.find((f) => f.name === lang)!.fields!)).toEqual(keys(PageTextSchema));
      const goals = e.fields.find((f) => f.name === 'goals');
      if (goals) expect(names(goals.fields!)).toEqual(keys(GoalSchema));
      const steps = e.fields.find((f) => f.name === 'steps');
      if (steps) expect(names(steps.fields!)).toEqual(keys(StepSchema));
    }
    expect(keys(PageDocSchema)).toEqual(['en', 'goals', 'heroImage', 'me', 'steps']);
  });

  test('the CMS requires what the site cannot do without', () => {
    const news = entry('news').fields;
    const en = news.find((f) => f.name === 'en')!.fields!;
    for (const name of ['title', 'summary']) expect(en.find((f) => f.name === name)?.required, `en.${name}`).toBe(true);
    expect(news.find((f) => f.name === 'gallery')!.fields!.find((f) => f.name === 'src')?.required).toBe(true);
    const goals = entry('page-home').fields.find((f) => f.name === 'goals')!.fields!;
    expect(goals.find((f) => f.name === 'icon')?.required).toBe(true);
    for (const id of ['home', 'about', 'membership', 'seafarers', 'contact', 'privacy']) {
      const me = entry(`page-${id}`).fields.find((f) => f.name === 'me')!.fields!;
      expect(me.find((f) => f.name === 'title')?.required, id).toBe(true);
    }
  });

  test('the home page offers its hero photo as an image upload', () => {
    const hero = entry('page-home').fields.find((f) => f.name === 'heroImage');
    expect(hero?.type).toBe('image');
  });
});
