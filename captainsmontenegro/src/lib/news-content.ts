import { getCollection } from 'astro:content';
import { sortNews, uniqueSlugs, type NewsItem } from './news';
import { toNewsItem } from './news-schema';

/** All published news, newest first. Drafts are never built. */
export async function getAllNews(): Promise<NewsItem[]> {
  const entries = await getCollection('news', ({ data }) => !data.draft);
  const slugs = uniqueSlugs(entries.map((e) => e.id));
  return sortNews(entries.map(({ id, data, body }) => toNewsItem(slugs[id], data, body ?? '')));
}
