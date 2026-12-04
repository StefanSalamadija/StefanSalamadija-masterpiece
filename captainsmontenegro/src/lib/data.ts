import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'astro/zod';
import type { Lang, PageId } from '../i18n/routes';
import settingsJson from '../data/settings.json';
import boardJson from '../data/board.json';
import documentsJson from '../data/documents.json';
import linksJson from '../data/links.json';
import homeJson from '../data/pages/home.json';
import aboutJson from '../data/pages/about.json';
import membershipJson from '../data/pages/membership.json';
import seafarersJson from '../data/pages/seafarers.json';
import contactJson from '../data/pages/contact.json';
import privacyJson from '../data/pages/privacy.json';

// Pages CMS drops a key when an editor clears the field, so every optional value needs a default:
// content the CMS accepts must never stop the build.
const str = z.string().default('');
const list = <T extends z.ZodType>(item: T) => z.array(item).default([]);

export const SettingsSchema = z.object({
  nameMe: z.string().min(1),
  nameEn: z.string().min(1),
  address: str,
  email: str,
  phone: str,
  facebook: str,
  linkedin: str,
  web3formsKey: str,
  cfAnalyticsToken: str,
  ifsmaMember: z.boolean().default(false),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const BoardMemberSchema = z.object({
  name: str,
  roleMe: str,
  roleEn: str,
  photo: z.string().optional(),
  order: z.number().default(Number.MAX_SAFE_INTEGER),
});
export const BoardSchema = z.object({ members: list(BoardMemberSchema) });
export type BoardMember = z.infer<typeof BoardMemberSchema>;

export const DocItemSchema = z.object({ titleMe: str, titleEn: str, file: str });
export const DocumentsSchema = z.object({ items: list(DocItemSchema) });
export type DocItem = z.infer<typeof DocItemSchema>;

export const LinkItemSchema = z.object({ name: str, descMe: str, descEn: str, url: str });
export const LinksSchema = z.object({ items: list(LinkItemSchema) });
export type LinkItem = z.infer<typeof LinkItemSchema>;

export const PageTextSchema = z.object({ title: str, intro: str, body: str });
export type PageText = z.infer<typeof PageTextSchema>;
export const GoalSchema = z.object({
  icon: z.enum(['flag', 'shield', 'cap', 'globe']).default('flag'),
  titleMe: str, titleEn: str, textMe: str, textEn: str,
});
export type Goal = z.infer<typeof GoalSchema>;
export const StepSchema = z.object({ titleMe: str, titleEn: str, textMe: str, textEn: str });
export type Step = z.infer<typeof StepSchema>;
export const PageDocSchema = z.object({
  me: PageTextSchema.extend({ title: z.string().min(1) }),
  en: PageTextSchema,
  goals: z.array(GoalSchema).optional(),
  steps: z.array(StepSchema).optional(),
  /** Home only: photo behind the headline, e.g. /uploads/images/boka.jpg. Empty shows the illustration. */
  heroImage: z.string().optional(),
});
export type PageDoc = z.infer<typeof PageDocSchema>;

function parseFile<S extends z.ZodType>(schema: S, raw: unknown, file: string): z.infer<S> {
  const res = schema.safeParse(raw);
  if (!res.success) throw new Error(`Invalid content in ${file}: ${z.prettifyError(res.error)}`);
  return res.data;
}

export function parseSettings(raw: unknown): Settings {
  return parseFile(SettingsSchema, raw, 'src/data/settings.json');
}

export function getSettings(): Settings {
  const s = parseSettings(settingsJson);
  const override = process.env.PUBLIC_FORM_KEY_OVERRIDE;
  if (override) return { ...s, web3formsKey: override, email: s.email || 'test@example.com' };
  return s;
}

export function parseBoard(raw: unknown): BoardMember[] {
  const { members } = parseFile(BoardSchema, raw, 'src/data/board.json');
  return members.filter((m) => m.name.trim() !== '').sort((a, b) => a.order - b.order);
}

export function getBoard(): BoardMember[] {
  if (process.env.BOARD_FIXTURE === '1') {
    return parseBoard(JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/board.json'), 'utf8')));
  }
  return parseBoard(boardJson);
}

export function parseDocuments(raw: unknown): DocItem[] {
  return parseFile(DocumentsSchema, raw, 'src/data/documents.json').items.filter((d) => d.titleMe.trim() && d.file.trim());
}
export function getDocuments(): DocItem[] {
  if (process.env.DOCS_FIXTURE === '1') {
    return parseDocuments(JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/documents.json'), 'utf8')));
  }
  return parseDocuments(documentsJson);
}

export function parseLinks(raw: unknown): LinkItem[] {
  return parseFile(LinksSchema, raw, 'src/data/links.json').items.filter((l) => l.name.trim() && l.url.startsWith('https://'));
}
export const getLinks = (): LinkItem[] => parseLinks(linksJson);

const pages = {
  home: homeJson, about: aboutJson, membership: membershipJson,
  seafarers: seafarersJson, contact: contactJson, privacy: privacyJson,
};
export type TextPageId = Exclude<PageId, 'news'>;

export function getPage(id: TextPageId): PageDoc {
  const doc = parseFile(PageDocSchema, pages[id], `src/data/pages/${id}.json`);
  const hero = process.env.HERO_FIXTURE;
  if (id === 'home' && hero) return { ...doc, heroImage: hero === 'none' ? '' : hero };
  return doc;
}

/** Split the association's name for the header: the last two words go on the smaller second line. */
export function brandLines(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 4) return [words.join(' '), ''];
  return [words.slice(0, -2).join(' '), words.slice(-2).join(' ')];
}

/** Pick `<base>Me` or `<base>En`; English falls back to Montenegrin when empty. */
export function localize(obj: Record<string, unknown>, lang: Lang, base: string): string {
  const me = String(obj[`${base}Me`] ?? '');
  if (lang === 'me') return me;
  const en = String(obj[`${base}En`] ?? '');
  return en.trim() ? en : me;
}

/** The page text in a language; English falls back to Montenegrin field by field. */
export function pageText(doc: PageDoc, lang: Lang): PageText {
  if (lang === 'me') return doc.me;
  return {
    title: doc.en.title || doc.me.title,
    intro: doc.en.intro || doc.me.intro,
    body: doc.en.body || doc.me.body,
  };
}
