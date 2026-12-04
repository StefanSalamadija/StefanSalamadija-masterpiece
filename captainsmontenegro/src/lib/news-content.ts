import { getCollection } from 'astro:content';
import { slugFromId, sortNews, type NewsItem } from './news';

/** All published news, newest first. Drafts are never built. */
export async function getAllNews(): Promise<NewsItem[]> {
  const entries = await getCollection('news', ({ data }) => !data.draft);
  return sortNews(
    entries.map(({ id, data, body }) => ({
      slug: slugFromId(id),
      date: data.date,
      featured: data.featured,
      image: data.image || undefined,
      imageAlt: data.imageAlt,
      gallery: data.gallery.filter((g) => g.src),
      me: { title: data.title, summary: data.summary, body: body ?? '' },
      en: data.en ? { title: data.en.title, summary: data.en.summary, body: data.en.body } : undefined,
    })),
  );
}
