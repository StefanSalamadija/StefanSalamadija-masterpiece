export type Lang = 'me' | 'en';
export type PageId = 'home' | 'about' | 'news' | 'membership' | 'seafarers' | 'contact' | 'privacy';

export const langs: Lang[] = ['me', 'en'];
export const otherLang = (lang: Lang): Lang => (lang === 'me' ? 'en' : 'me');

const routes: Record<PageId, Record<Lang, string>> = {
  home: { me: '/', en: '/en/' },
  about: { me: '/o-nama', en: '/en/about' },
  news: { me: '/vijesti', en: '/en/news' },
  membership: { me: '/clanstvo', en: '/en/membership' },
  seafarers: { me: '/za-pomorce', en: '/en/for-seafarers' },
  contact: { me: '/kontakt', en: '/en/contact' },
  privacy: { me: '/privatnost', en: '/en/privacy' },
};

export function pathFor(page: PageId, lang: Lang): string {
  return routes[page][lang];
}

export function newsPath(slug: string, lang: Lang): string {
  return `${routes.news[lang]}/${slug}`;
}

const strip = (p: string): string => (p.length > 1 ? p.replace(/\/+$/, '') : p) || '/';

/** Map a path to the same page in the target language. */
export function altPath(currentPath: string, target: Lang, opts: { newsHasEn?: boolean } = {}): string {
  const path = strip(currentPath);
  const from = otherLang(target);
  for (const page of Object.keys(routes) as PageId[]) {
    const src = strip(routes[page][from]);
    if (path === src) return routes[page][target];
    if (page === 'news' && path.startsWith(src + '/')) {
      const rest = path.slice(src.length + 1);
      if (/^\d+$/.test(rest)) return `${routes.news[target]}/${rest}`;
      return opts.newsHasEn === false ? routes.news[target] : newsPath(rest, target);
    }
  }
  return routes.home[target];
}
