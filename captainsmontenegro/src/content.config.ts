import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { NewsSchema } from './lib/news-schema';

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: process.env.NEWS_DIR ?? './src/content/news' }),
  schema: NewsSchema,
});

export const collections = { news };
