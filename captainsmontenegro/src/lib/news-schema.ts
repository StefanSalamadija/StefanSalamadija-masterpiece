// The news schema, kept apart from content.config.ts so unit tests can feed it what Pages CMS writes.
// Pages CMS drops a key when an editor clears a field. Anything the CMS lets an editor save must
// parse, because one failing file stops every later deploy for every editor.
import { z } from 'astro/zod';
import { normalizeDate, type NewsItem } from './news';

const required = z.string().trim().min(1); // the CMS marks these fields required
const optional = z.string().trim().default('');
const hasSrc = (g: unknown) => typeof g === 'object' && g !== null && typeof (g as { src?: unknown }).src === 'string' && (g as { src: string }).src.trim() !== '';

export const NewsSchema = z.object({
  date: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'), z.date()]).transform(normalizeDate),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  title: required,
  summary: required,
  image: z.string().optional(),
  imageAlt: optional,
  gallery: z.preprocess(
    (v) => (Array.isArray(v) ? v.filter(hasSrc) : v),
    z.array(z.object({ src: z.string(), alt: optional })).default([]),
  ),
  en: z.object({ title: optional, summary: optional, body: optional }).optional(),
});
export type NewsData = z.infer<typeof NewsSchema>;

/** Turn parsed front matter into a NewsItem. An incomplete translation counts as none; a photo without a description is described by the title. */
export function toNewsItem(slug: string, d: NewsData, body: string): NewsItem {
  const en = d.en && d.en.title && d.en.summary ? { title: d.en.title, summary: d.en.summary, body: d.en.body } : undefined;
  return {
    slug,
    date: d.date,
    featured: d.featured,
    image: d.image || undefined,
    imageAlt: d.image ? d.imageAlt || d.title : d.imageAlt,
    gallery: d.gallery,
    me: { title: d.title, summary: d.summary, body },
    en,
  };
}
