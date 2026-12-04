import type { Lang } from './routes';

const strings = {
  'nav.about': { me: 'O nama', en: 'About' },
  'nav.news': { me: 'Vijesti', en: 'News' },
  'nav.membership': { me: 'Članstvo', en: 'Membership' },
  'nav.seafarers': { me: 'Za pomorce', en: 'For seafarers' },
  'nav.contact': { me: 'Kontakt', en: 'Contact' },
  'nav.label': { me: 'Glavni meni', en: 'Main menu' },
  'nav.menu': { me: 'Meni', en: 'Menu' },
  'lang.label': { me: 'Jezik', en: 'Language' },
  'cta.join': { me: 'Postanite član', en: 'Become a member' },
  'cta.news': { me: 'Najnovije vijesti', en: 'Latest news' },
  'news.all': { me: 'Sve vijesti', en: 'All news' },
  'news.readMore': { me: 'Pročitajte više', en: 'Read more' },
  'news.empty': { me: 'Još nema objavljenih vijesti.', en: 'No news has been published yet.' },
  'news.prev': { me: 'Novije', en: 'Newer' },
  'news.next': { me: 'Starije', en: 'Older' },
  'news.page': { me: 'Strana', en: 'Page' },
  'news.back': { me: 'Nazad na vijesti', en: 'Back to news' },
  'news.gallery': { me: 'Galerija', en: 'Gallery' },
  'gallery.prev': { me: 'Prethodna fotografija', en: 'Previous photo' },
  'gallery.next': { me: 'Sljedeća fotografija', en: 'Next photo' },
  'share.label': { me: 'Podijelite', en: 'Share' },
  'share.copy': { me: 'Kopiraj link', en: 'Copy link' },
  'share.copied': { me: 'Link je kopiran', en: 'Link copied' },
  'footer.top': { me: 'Na vrh', en: 'Back to top' },
  'footer.privacy': { me: 'Privatnost', en: 'Privacy' },
  'skip': { me: 'Preskoči na sadržaj', en: 'Skip to content' },
  'notfound.title': { me: 'Stranica nije pronađena', en: 'Page not found' },
  'brand.line1': { me: 'Udruženje pomorskih kapetana', en: 'Association of Master Mariners' },
  'brand.line2': { me: 'Crne Gore', en: 'of Montenegro' },
  'brand.tag': { me: 'Strukovno udruženje', en: 'Professional association' },
} as const satisfies Record<string, Record<Lang, string>>;

export type UiKey = keyof typeof strings;

export function t(lang: Lang, key: UiKey): string {
  return strings[key][lang];
}
