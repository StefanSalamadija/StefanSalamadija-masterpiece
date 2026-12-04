import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { normalizeDate } from './lib/news';

const text = (max: number) => z.string().trim().min(1).max(max);

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: process.env.NEWS_DIR ?? './src/content/news' }),
  schema: z
    .object({
      date: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'), z.date()]).transform(normalizeDate),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      title: text(300),
      summary: text(240),
      image: z.string().optional(),
      imageAlt: z.string().default(''),
      gallery: z.array(z.object({ src: z.string().min(1), alt: z.string().default('') })).default([]),
      en: z.object({ title: text(300), summary: text(240), body: z.string().default('') }).optional(),
    })
    .refine((d) => !d.image || d.imageAlt.trim() !== '', { message: 'imageAlt is required when image is set', path: ['imageAlt'] }),
});

export const collections = { news };
