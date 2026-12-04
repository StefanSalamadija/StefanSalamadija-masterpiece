# captainsmontenegro.me Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bilingual (Montenegrin/English) static website for the Udruženje pomorskih kapetana Crne Gore, editable through Pages CMS, with membership and contact forms delivered by e-mail, hosted free on Cloudflare Pages at captainsmontenegro.me.

**Architecture:** Astro static build. Every page exists twice (ME at the root, EN under `/en/`) as a thin route file that renders one shared view component with a `lang` prop. All editable content lives in the repo as JSON data files and Markdown news files, validated by zod at build time; Pages CMS commits to `main`, Cloudflare Pages rebuilds on every push and keeps the last good deploy if a build fails.

**Tech Stack:** Node 22, Astro 7.x, TypeScript, `marked` (Markdown strings from CMS fields), `sharp` (post-build image shrinking), Fontsource (EB Garamond, Manrope), `@astrojs/sitemap`, Vitest (unit), `@playwright/test` 1.63.0 (e2e), Web3Forms (form delivery), Pages CMS (`.pages.yml`), Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-04-captainsmontenegro-design.md` (approved 2026-12-04). Visual reference: the approved prototype, saved as `docs/prototype/index.html`.

## Global Constraints

- Languages: ME is default at `/`, EN at `/en/`. `<html lang>`: `sr-Latn-ME` for ME, `en` for EN. hreflang values: `sr-ME`, `en`, plus `x-default` → ME.
- News: ME fields required; EN optional and all-or-nothing (if `en.title` is set, `en.summary` is required). A news item without EN is absent from every `/en/` page.
- Routes (exact): ME `/`, `/o-nama`, `/vijesti`, `/vijesti/<slug>`, `/clanstvo`, `/za-pomorce`, `/kontakt`, `/privatnost`; EN `/en/`, `/en/about`, `/en/news`, `/en/news/<slug>`, `/en/membership`, `/en/for-seafarers`, `/en/contact`, `/en/privacy`. A news item uses the same `<slug>` (its file name without date prefix) in both languages. Pagination: 12 per page, `/vijesti/2`, `/en/news/2`.
- Design tokens (exact): `--navy #0c1e33`, `--navy2 #132b47`, `--brass #b8955a`, `--brass2 #d9bd85`, light bg `#f7f4ee`, dark bg `#0a1828`, light ink `#14202e`, dark ink `#e9e4d8`. Headings EB Garamond 500/600/700; text Manrope 400–700; both self-hosted via Fontsource. Light and dark via `prefers-color-scheme`.
- No client framework. Client JS only for: mobile menu, forms. No runtime requests to third parties except the Web3Forms POST and the optional Cloudflare Web Analytics beacon.
- Running cost: zero. No cookies, no cookie banner.
- No invented facts on the live site: board, contact and form key are blank until the association supplies them; `npm run check:launch` must pass before the domain is pointed.
- Media uploads go to `public/uploads/` (images in `public/uploads/images/`, PDFs in `public/uploads/docs/`), referenced as `/uploads/...`.
- Every page must fit a 360 px wide viewport with no horizontal scroll; tap targets ≥ 44 px; visible focus; every `<img>` has alt text.
- Development happens on `main` of `StefanSalamadija/captainsmontenegro` until launch (nothing is live there yet).

## Review Focus

1. **News without English translation** — must not appear in `/en/news`, home EN latest list, or the EN sitemap; the language switch on its ME page leads to `/en/news`. (Task 3 tests.)
2. **Form delivery failure** (network error, Web3Forms returns `success:false`, or no key configured) — the visitor sees an error naming the association's e-mail, never a success message; double-clicking submit sends once. (Task 5 tests.)
3. **Long unbroken words and long titles on a 360 px phone** (e.g. "Međunarodna konvencija o standardima obuke, izdavanja uvjerenja i držanja straže pomoraca") — no horizontal scroll on cards, article and header. (Task 3 and 4 tests.)
4. **Empty pre-launch data** (no board members, blank address/e-mail/phone, no documents) — sections hide or show a neutral line instead of broken markup; launch check fails. (Task 4 and 8 tests.)
5. **Date-only strings parsed as UTC** — a news dated `2026-06-25` must display as 25 June in both languages in any timezone. (Task 3 unit test.)

---

## File Structure

```
astro.config.mjs            site URL, i18n off (manual routes), sitemap integration
package.json                scripts: dev, build, postbuild, test, test:e2e, check:links, check:launch
.pages.yml                  Pages CMS configuration
public/_headers             security headers for Cloudflare Pages
public/robots.txt, public/favicon.svg, public/og-default.png
public/uploads/images/.gitkeep, public/uploads/docs/.gitkeep
scripts/optimize-images.mjs shrink dist/uploads images > 1600 px wide (postbuild)
scripts/check-links.mjs     every internal href/src in dist resolves
scripts/check-launch.mjs    fails while launch data is missing
src/styles/global.css       tokens, base type, .band/.wrap utilities (from prototype)
src/i18n/ui.ts              UI strings + t()
src/i18n/routes.ts          route table + path helpers
src/lib/data.ts             zod schemas + loaders for src/data/*.json
src/lib/markdown.ts         renderMd()
src/lib/news.ts             news queries + date formatting
src/scripts/menu.ts         mobile menu toggle
src/scripts/forms.ts        Web3Forms submit handler
src/content.config.ts       news collection
src/content/news/*.md       news (file name YYYY-MM-DD-slug.md)
src/data/settings.json, board.json, documents.json, links.json
src/data/pages/{home,about,membership,seafarers,contact,privacy}.json
src/layouts/Base.astro      <head> SEO, header, footer, skip link
src/components/             Header, Footer, LangSwitch, HeroScene, Goals, NewsCard, NewsList,
                            Pagination, Gallery, ShareButtons, Board, Documents, LinksList,
                            JoinForm, ContactForm, Prose
src/views/                  HomeView, AboutView, NewsIndexView, NewsArticleView, MembershipView,
                            SeafarersView, ContactView, PrivacyView (each takes lang)
src/pages/…                 thin route files for both languages + 404.astro
tests/unit/*.test.ts        Vitest
tests/e2e/*.spec.ts         Playwright against `astro preview`
tests/fixtures/news/*.md    fixture news used by e2e (NEWS_DIR)
docs/UREDNICI.md            editor guide (Montenegrin)
docs/OBJAVA.md              Cloudflare, Pages CMS, Web3Forms, DNS steps (Montenegrin)
.github/workflows/ci.yml    test + build + e2e + link check on push
```

---

### Task 1: Project skeleton, layout, i18n routing

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/styles/global.css`, `src/i18n/ui.ts`, `src/i18n/routes.ts`, `src/layouts/Base.astro`, `src/components/{Header,Footer,LangSwitch}.astro`, `src/scripts/menu.ts`, `src/pages/index.astro`, `src/pages/en/index.astro`, `src/pages/404.astro`, `playwright.config.ts`, `vitest.config.ts`, `.github/workflows/ci.yml`, `docs/superpowers/specs/…-design.md` (copy), `docs/superpowers/plans/…md` (this file), `docs/prototype/index.html`
- Test: `tests/unit/routes.test.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces:
  - `type Lang = 'me' | 'en'`; `type PageId = 'home'|'about'|'news'|'membership'|'seafarers'|'contact'|'privacy'`
  - `pathFor(page: PageId, lang: Lang): string` — from the route table in Global Constraints (`'home','en'` → `/en/`).
  - `newsPath(slug: string, lang: Lang): string` → `/vijesti/<slug>` | `/en/news/<slug>`
  - `altPath(currentPath: string, target: Lang, opts?: { newsHasEn?: boolean }): string` — maps a path to the other language; unknown paths → that language's home; a news article with `newsHasEn === false` → `pathFor('news', target)`. Trailing slashes tolerated.
  - `t(lang: Lang, key: UiKey): string` with keys at least: `nav.about, nav.news, nav.membership, nav.seafarers, nav.contact, cta.join, cta.news, news.all, news.readMore, news.empty, news.prev, news.next, share.label, share.copy, share.copied, form.*` (form keys listed in Task 5), `footer.top, skip`.
  - `Base.astro` props: `{ lang: Lang; title: string; description: string; path: string; alt?: string; image?: string; noindex?: boolean }`.

- [ ] **Step 1:** `npm create astro@latest . -- --template minimal --typescript strict --no-git --install`; add deps `@fontsource/eb-garamond @fontsource/manrope @astrojs/sitemap marked`; dev deps `vitest @playwright/test@1.63.0`. Scripts: `test: vitest run`, `test:e2e: playwright test --trace off`. Run `npm run build` → exits 0.
- [ ] **Step 2: Write failing tests** `tests/unit/routes.test.ts`:
  ```ts
  expect(pathFor('about','me')).toBe('/o-nama'); expect(pathFor('about','en')).toBe('/en/about');
  expect(pathFor('home','en')).toBe('/en/');
  expect(altPath('/clanstvo','en')).toBe('/en/membership');
  expect(altPath('/en/for-seafarers/','me')).toBe('/za-pomorce');
  expect(altPath('/vijesti/2','en')).toBe('/en/news/2');
  expect(altPath('/vijesti/dan-pomoraca','en',{newsHasEn:true})).toBe('/en/news/dan-pomoraca');
  expect(altPath('/vijesti/dan-pomoraca','en',{newsHasEn:false})).toBe('/en/news');
  expect(altPath('/nepoznato','en')).toBe('/en/');
  expect(t('en','nav.about')).toBe('About'); expect(t('me','nav.about')).toBe('O nama');
  ```
- [ ] **Step 3:** `npm test` → FAIL (module not found).
- [ ] **Step 4:** Implement `src/i18n/routes.ts` and `src/i18n/ui.ts` (strings from the prototype). `npm test` → PASS.
- [ ] **Step 5:** Port the prototype's header, footer, tokens and type into `global.css`, `Header.astro` (brand mark SVG, nav from `pathFor`, `LangSwitch` as two links `ME`/`EN` with `aria-current` on the active one, menu button ≤ 960 px), `Footer.astro`, `Base.astro` (skip link to `#main`, `<main id="main">`, fonts imported from Fontsource in `global.css`). Language switch is a plain link to `alt ?? altPath(path, other)` — no localStorage. `index.astro`/`en/index.astro` render Base with a placeholder heading; `404.astro` bilingual "Stranica nije pronađena / Page not found" with links to both homes.
- [ ] **Step 6: Write e2e** `tests/e2e/shell.spec.ts`. `astro.config.mjs` sets `outDir: process.env.OUT_DIR ?? 'dist'`. `playwright.config.ts` defines two projects, each with its own `webServer` (`astro build && cp -r tests/fixtures/uploads/. $OUT_DIR/uploads/ && astro preview --port <port>`):
  - `full` — port 4321, env `OUT_DIR=dist-full NEWS_DIR=tests/fixtures/news BOARD_FIXTURE=1 PUBLIC_FORM_KEY_OVERRIDE=test-key`, runs `tests/e2e/*.spec.ts` except `*.bare.spec.ts`.
  - `bare` — port 4322, env `OUT_DIR=dist-bare NEWS_DIR=tests/fixtures/news`, runs `tests/e2e/*.bare.spec.ts` (empty-data behaviour).
  Add `dist-*` to `.gitignore`. Tests in `shell.spec.ts`:
  - `/` has `html[lang="sr-Latn-ME"]`, `/en/` has `html[lang="en"]`.
  - Clicking `EN` on `/` lands on `/en/`.
  - At viewport 360×740 on `/` and `/en/`: `document.documentElement.scrollWidth <= 360`; menu button visible, nav hidden until clicked, then visible.
  - `/does-not-exist` returns the 404 page with both home links.
  Run `npm run test:e2e` → PASS.
- [ ] **Step 7:** `ci.yml`: on push/PR, Node 22, `npm ci`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e`, `npm run check:links` (script added in Task 6; until then omit the step). Commit spec, plan, prototype and skeleton: `git commit -m "Set up the Astro site with bilingual layout and routing"`.

### Task 2: Data layer (settings, board, documents, links, page texts)

**Files:**
- Create: `src/lib/data.ts`, `src/lib/markdown.ts`, `src/data/settings.json`, `src/data/board.json`, `src/data/documents.json`, `src/data/links.json`, `src/data/pages/{home,about,membership,seafarers,contact,privacy}.json`, `src/components/Prose.astro`
- Test: `tests/unit/data.test.ts`

**Interfaces:**
- Produces (zod schemas exported from `src/lib/data.ts`, loaders parse the JSON and throw with the file name on failure):
  - `Settings = { nameMe: string; nameEn: string; address: string; email: string; phone: string; facebook: string; linkedin: string; web3formsKey: string; cfAnalyticsToken: string; ifsmaMember: boolean }` (all strings default `''`). `getSettings(): Settings` — when `process.env.PUBLIC_FORM_KEY_OVERRIDE` is set it replaces `web3formsKey` and `email` becomes `test@example.com` if blank (e2e only).
  - `BoardMember = { name: string; roleMe: string; roleEn: string; photo?: string; order: number }`; `getBoard(): BoardMember[]` sorted by `order`, entries with empty `name` dropped. File shape `{ "members": [...] }`. When `process.env.BOARD_FIXTURE === '1'` it reads `tests/fixtures/board.json` (3 named members, orders 2,1,3) instead (e2e only).
  - `DocItem = { titleMe: string; titleEn: string; file: string }`; `getDocuments(): DocItem[]`, entries with empty `file` dropped. File `{ "items": [...] }`.
  - `LinkItem = { name: string; descMe: string; descEn: string; url: string }`; `getLinks(): LinkItem[]` (url must be `https://` or empty → dropped). File `{ "items": [...] }`.
  - `PageText = { title: string; intro: string; body: string }` (body Markdown); `PageDoc = { me: PageText; en: PageText; goals?: Goal[]; steps?: Step[] }`, `Goal = { icon: 'flag'|'shield'|'cap'|'globe'; titleMe; titleEn; textMe; textEn }`, `Step = { titleMe; titleEn; textMe; textEn }`. `getPage(id: Exclude<PageId,'news'>): PageDoc`.
  - `localize<T>(obj, lang, base: string): string` — returns `obj[base + 'Me']` or `obj[base + 'En']`; for EN falls back to ME if the EN string is empty.
  - `renderMd(md: string): string` (marked, `gfm: true`, `breaks: true`); `Prose.astro` props `{ html: string }` wraps in `.prose`.

- [ ] **Step 1: Write failing tests** `tests/unit/data.test.ts`:
  - `getSettings().nameMe` equals `"Udruženje pomorskih kapetana Crne Gore"`.
  - `BoardSchema.safeParse({members:[{name:'A',roleMe:'x',roleEn:'y'}]})` fails (no `order`).
  - `getBoard()` with fixture `[{name:'',…,order:1},{name:'B',…,order:2},{name:'A',…,order:1}]` (via exported `parseBoard(raw)`) returns names `['A','B']`.
  - `parseLinks({items:[{name:'x',descMe:'',descEn:'',url:'http://a'}]})` returns `[]`.
  - `localize({titleMe:'Cilj',titleEn:''},'en','title')` → `'Cilj'`.
  - `renderMd('**a**\nb')` → `'<p><strong>a</strong><br>b</p>\n'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `data.ts` (export both `parseX(raw)` and `getX()` that imports the JSON) and `markdown.ts`. Seed JSON: settings with the two names and blanks; board with the three roles (Predsjednik/President, Potpredsjednik/Vice-president, Sekretar/Secretary) and empty names; documents empty; links = the five from the prototype (IMO `https://www.imo.org`, IFSMA `https://www.ifsma.org`, ILO `https://www.ilo.org`, UCG `https://www.ucg.ac.me`, Uprava pomorske sigurnosti with empty url); page JSONs with the prototype's texts (final copy comes in Task 8).
- [ ] **Step 4:** `npm test` → PASS. Commit `"Add validated content data and loaders"`.

### Task 3: News collection, list and article pages

**Files:**
- Create: `src/content.config.ts`, `src/lib/news.ts`, `src/components/{NewsCard,NewsList,Pagination,Gallery,ShareButtons}.astro`, `src/views/{NewsIndexView,NewsArticleView}.astro`, `src/pages/vijesti/[...page].astro`, `src/pages/vijesti/[slug].astro`, `src/pages/en/news/[...page].astro`, `src/pages/en/news/[slug].astro`, `tests/fixtures/news/*.md` (5 files, below), `src/content/news/.gitkeep`
- Test: `tests/unit/news.test.ts`, `tests/e2e/news.spec.ts`

**Interfaces:**
- Consumes: `Lang`, `newsPath`, `pathFor`, `altPath`, `t`, `renderMd`, `Base`.
- Produces:
  - Collection `news`, loader `glob({ pattern: '*.md', base: process.env.NEWS_DIR ?? './src/content/news' })`, id = file name. Schema: `{ date: string /^\d{4}-\d{2}-\d{2}$/, draft: boolean = false, featured: boolean = false, title: string min 1, summary: string min 1 max 240, image?: string, imageAlt: string = '', gallery: {src: string, alt: string}[] = [], en?: { title: string min 1, summary: string min 1 max 240, body: string = '' } }`, refine: `image` set ⇒ `imageAlt` non-empty. ME body = Markdown body.
  - `type NewsItem = { slug: string; date: string; featured: boolean; image?: string; imageAlt: string; gallery: {src;alt}[]; me: {title;summary;body}; en?: {title;summary;body} }`
  - `slugFromId(id: string): string` — strips `.md` and a leading `YYYY-MM-DD-`.
  - `toNewsItem(entry): NewsItem`; `getAllNews(): Promise<NewsItem[]>` — drops `draft`, sorts by date desc then featured first among same date.
  - `newsFor(items: NewsItem[], lang: Lang): NewsItem[]` — EN keeps only items with `en`.
  - `formatDate(iso: string, lang: Lang): string` — builds a local `Date(y, m-1, d)`; ME uses `sr-Latn-ME`, EN `en-GB`, `{day:'numeric', month:'long', year:'numeric'}`.
  - `NewsCard` props `{ item: NewsItem; lang: Lang }` — without `image` it shows the brass compass placeholder SVG.

- [ ] **Step 1: Fixtures** in `tests/fixtures/news/`: `2026-06-25-dan-pomoraca.md` (ME+EN, image `/uploads/images/fixture.jpg` + alt, gallery of 2), `2026-10-14-okrugli-sto.md` (ME only, no image), `2026-11-28-skupstina.md` (ME+EN), `2026-11-30-dugi-naslov.md` (ME+EN, title = the long STCW sentence from Review Focus 3 plus one 40-char unbroken word), `2026-12-01-nacrt.md` (`draft: true`). Add `tests/fixtures/uploads/images/fixture.jpg` (800×450 navy JPEG generated with sharp; the e2e webServer copies it into the build output).
  Also 12 extra generated ME+EN items for pagination: generate them in `tests/fixtures/news/` via a committed script `tests/fixtures/make-pagination.mjs` (files `2025-01-<dd>-arhiva-<n>.md`, n = 1..12).
- [ ] **Step 2: Write failing unit tests** `tests/unit/news.test.ts`:
  - `slugFromId('2026-06-25-dan-pomoraca.md')` → `'dan-pomoraca'`.
  - With `process.env.TZ='America/Los_Angeles'` set in `vitest.config.ts` (`test.env`): `formatDate('2026-06-25','en')` → `'25 June 2026'`; `formatDate('2026-06-25','me')` contains `'25.'` and `'jun'`.
  - `newsFor([a(me+en), b(me only)],'en').map(x=>x.slug)` → `['a']`; for `'me'` → `['a','b']`.
- [ ] **Step 3:** `npm test` → FAIL. Implement `news.ts` + `content.config.ts`. `npm test` → PASS.
- [ ] **Step 4:** Implement components and views. List: `paginate(newsFor(all, lang), { pageSize: 12 })`; empty list shows `t(lang,'news.empty')`. Article: title, date, image (if any, `aspect-ratio:16/9; object-fit:cover`), `Prose` of body, `Gallery` (native horizontal scroller with scroll-snap, Previous/Next buttons, arrow keys), `ShareButtons` (Facebook `https://www.facebook.com/sharer/sharer.php?u=`, LinkedIn `https://www.linkedin.com/sharing/share-offsite/?url=`, Viber `viber://forward?text=`, Copy link button using `navigator.clipboard.writeText` with `share.copied` feedback), back link to the list. Base gets `alt = altPath(path, other, { newsHasEn: !!item.en })` and `image = item.image`. Long words: `.news h3, .article h1, .prose { overflow-wrap: anywhere; hyphens: auto }`.
- [ ] **Step 5: Write e2e** `tests/e2e/news.spec.ts`:
  - `/vijesti` lists 12 cards and a link to `/vijesti/2`; `/vijesti/2` lists the rest (16 non-draft fixtures → 4).
  - `/en/news` and `/en/news/2` together contain no card titled "Okrugli sto" and no link to `/en/news/okrugli-sto`; `GET /en/news/okrugli-sto` is 404.
  - On `/vijesti/okrugli-sto` the `EN` link href is `/en/news`; on `/vijesti/dan-pomoraca` it is `/en/news/dan-pomoraca`.
  - Draft "nacrt" appears nowhere; `/vijesti/nacrt` is 404.
  - `/vijesti/okrugli-sto` card on the list shows the placeholder SVG (`[data-placeholder]`).
  - At 360×740, `/vijesti`, `/vijesti/dugi-naslov`, `/en/news/dugi-naslov`: `scrollWidth <= 360`.
  - `/en/news/dan-pomoraca` shows `25 June 2026`.
  Run → PASS. Commit `"Add news with bilingual lists, articles and galleries"`.

### Task 4: Home, About, For seafarers, Privacy pages

**Files:**
- Create: `src/components/{HeroScene,Goals,Board,Documents,LinksList}.astro`, `src/views/{HomeView,AboutView,SeafarersView,PrivacyView}.astro`, route files `src/pages/{index,o-nama,za-pomorce,privatnost}.astro` and `src/pages/en/{index,about,for-seafarers,privacy}.astro` (index files replace Task 1 placeholders)
- Test: `tests/e2e/pages.spec.ts`

**Interfaces:**
- Consumes: `getPage`, `getBoard`, `getDocuments`, `getLinks`, `getSettings`, `localize`, `renderMd`, `getAllNews`, `newsFor`, `NewsCard`.
- Produces: views take `{ lang: Lang }`; `Board`/`Documents`/`LinksList` render nothing (no heading either) when their list is empty.

- [ ] **Step 1: Write e2e** `tests/e2e/pages.spec.ts` (build uses real `src/data`, fixture news):
  - Each of the 8 routes returns 200 and has exactly one `<h1>`; `<title>` contains the association name in that language.
  - Home ME shows ≤ 3 news cards and the newest is "Dugi naslov…" (2026-11-30, the draft excluded); home EN never shows "Okrugli sto".
  - Home hero CTA `Postanite član` → `/clanstvo`; EN `Become a member` → `/en/membership`.
  - `full`: About shows 3 people in `[data-board]`, sorted by `order`.
  - `bare` (`tests/e2e/pages.bare.spec.ts`): About has no `[data-board]` element and no board heading; contact page shows no address/phone rows (seed blanks) and no empty `dd`.
  - Seafarers lists 4 external links with `rel="noopener"` and `target` absent; the UPS entry without url is not rendered.
  - At 360×740 every one of these routes: `scrollWidth <= 360`.
- [ ] **Step 2:** `npm run test:e2e -- pages` → FAIL.
- [ ] **Step 3:** Implement. `HeroScene.astro` = the prototype's hero SVG verbatim (scene, ship, compass rose) with `aria-hidden`. Goals icon names map to the prototype's four icon SVGs. Documents link to the PDF with the size suffix "PDF". Privacy view renders `privacy.json` body.
- [ ] **Step 4:** `npm run test:e2e` → PASS. Commit `"Add home, about, seafarers and privacy pages"`.

### Task 5: Membership and contact forms

**Files:**
- Create: `src/scripts/forms.ts`, `src/components/{JoinForm,ContactForm}.astro`, `src/views/{MembershipView,ContactView}.astro`, `src/pages/{clanstvo,kontakt}.astro`, `src/pages/en/{membership,contact}.astro`
- Modify: `src/i18n/ui.ts` (form keys)
- Test: `tests/unit/forms.test.ts`, `tests/e2e/forms.spec.ts`

**Interfaces:**
- Consumes: `getSettings().web3formsKey`, `.email`, `t`, `getPage('membership').steps`.
- Produces:
  - `validate(data: Record<string,string>, kind: 'join'|'contact'): string[]` — returns names of invalid fields: `name` (trimmed empty), `email` (not matching `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`), `consent` (≠ `'on'`), and for contact `message` (trimmed empty).
  - `buildPayload(data, kind, key, lang): Record<string,string>` → `{ access_key: key, subject: 'Nova pristupnica — <name>' | 'Poruka sa sajta — <name>', from_name: 'captainsmontenegro.me', botcheck: '', ...data, jezik: lang }`.
  - `initForm(form: HTMLFormElement): void` — reads `data-kind`, `data-key`, `data-lang`, `data-fallback-email` from the form.
  - Form field names: join `name, email, phone, rank, company, message, consent`; contact `name, email, message, consent`; hidden honeypot `botcheck` (visually hidden checkbox, `tabindex=-1`).
  - `ContactView`: intro from `contact.json`, then a `<dl>` of address / e-mail / phone / Facebook / LinkedIn from settings, omitting blank ones, then `ContactForm`. `MembershipView`: intro + body, `steps` list, `JoinForm`, link to the PDF form if `documents` has an item whose `file` contains `pristupnica`.
  - UI keys: `form.name, form.email, form.phone, form.rank, form.rank.kdp, form.rank.kop, form.rank.ofc, form.rank.oth, form.company, form.message, form.consent, form.send, form.sending, form.ok, form.err, form.invalid, form.inactive`.

- [ ] **Step 1: Write failing unit tests** `tests/unit/forms.test.ts`: `validate({name:' ',email:'a@b',consent:''},'join')` → `['name','email','consent']`; `validate({name:'A',email:'a@b.me',consent:'on',message:''},'contact')` → `['message']`; `buildPayload({name:'Ana'},'join','K','en').subject` → `'Nova pristupnica — Ana'` and `.access_key` → `'K'`.
- [ ] **Step 2:** `npm test` → FAIL. Implement pure functions in `forms.ts`. → PASS.
- [ ] **Step 3:** Implement `initForm`: on submit `preventDefault`; invalid → mark fields `aria-invalid`, focus first, show `form.invalid` in the `role="status"` box; honeypot checked → silently show success without sending; empty key → show `form.inactive` (+ fallback e-mail as text) and do not send; otherwise disable button (label `form.sending`), `fetch('https://api.web3forms.com/submit', { method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'}, body: JSON.stringify(payload) })`; `res.ok && json.success === true` → `form.ok`, reset form; anything else or thrown → `form.err` with the fallback e-mail; re-enable button in `finally`. `form.err`/`form.inactive` include the e-mail only if `settings.email` is non-empty.
- [ ] **Step 4: Write e2e** `tests/e2e/forms.spec.ts` (project `full`, key `test-key`) and `tests/e2e/forms.bare.spec.ts` (project `bare`, no key):
  - Empty submit on `/clanstvo` → status shows the invalid message, `name` has `aria-invalid="true"`, no request to `api.web3forms.com`.
  - Valid submit with `page.route('**/api.web3forms.com/**')` fulfilling `{success:true}` → success message; request body JSON has `access_key: 'test-key'`, `name`, `email`, `jezik: 'me'`; form fields cleared.
  - Route fulfilling `{status:400, body:{success:false}}` → error message, no success text.
  - Route aborted → error message.
  - Double click on submit with a 500 ms delayed route → exactly 1 request.
  - `/en/contact` valid submit → English success text, `jezik: 'en'`.
  - `forms.bare.spec.ts`: valid submit → inactive message, 0 requests to `api.web3forms.com`.
- [ ] **Step 5:** `npm run test:e2e` → PASS. Commit `"Add membership and contact forms via Web3Forms"`.

### Task 6: SEO, headers, images, link check

**Files:**
- Create: `public/_headers`, `public/robots.txt`, `public/favicon.svg`, `public/og-default.png`, `scripts/optimize-images.mjs`, `scripts/check-links.mjs`
- Modify: `src/layouts/Base.astro`, `astro.config.mjs`, `package.json`, `.github/workflows/ci.yml`
- Test: `tests/e2e/seo.spec.ts`, `tests/unit/optimize.test.ts`

**Interfaces:**
- Produces: `npm run check:links` (exit 1 listing broken `href`/`src` in `dist/**/*.html`, ignoring external, `mailto:`, `tel:`, `viber:` and `#` links); `postbuild` runs `optimize-images.mjs`, exporting `shrink(file: string, maxWidth = 1600): Promise<boolean>` (true if rewritten; JPEG q80, PNG compressionLevel 9, WebP q80; files ≤ maxWidth untouched).

- [ ] **Step 1: Write failing tests:** unit `shrink()` on a generated 3000×1000 JPEG in a temp dir → returns true and the file is 1600 px wide; on 800 px → false. e2e `seo.spec.ts`: on `/o-nama` there are `link[rel=alternate][hreflang=sr-ME][href$="/o-nama"]`, `[hreflang=en][href$="/en/about"]`, `[hreflang=x-default]`; `/vijesti/okrugli-sto` has no `hreflang=en` alternate; `/vijesti/dan-pomoraca` has `meta[property="og:image"]` ending `/uploads/images/fixture.jpg`, other pages end `/og-default.png`; `canonical` is absolute on `https://captainsmontenegro.me`; `/sitemap-index.xml` is 200 and the sitemap has no `/en/news/okrugli-sto`; `/robots.txt` references the sitemap.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement: `site: 'https://captainsmontenegro.me'`; Base emits `<title>` (`<page> · <association name>`, home = name only), description, canonical, hreflang (skipped when `alt` points to a list because the article has no EN), OG/Twitter tags, `theme-color #0c1e33`, favicon, and the Cloudflare analytics script only when `cfAnalyticsToken` is non-empty. Sitemap filter excludes 404 and paginated pages ≥ 2. `_headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, long cache for `/_astro/*`.
- [ ] **Step 4:** Run unit + e2e + `npm run build && npm run check:links` → PASS; add check:links to CI. Commit `"Add SEO tags, sitemap, headers, image shrinking and link check"`.

### Task 7: Pages CMS configuration and editor guide

**Files:**
- Create: `.pages.yml`, `docs/UREDNICI.md`
- Test: `tests/unit/cms-config.test.ts`

**Interfaces:**
- Consumes: the schemas from Tasks 2 and 3 (field names must match exactly).
- Produces: `.pages.yml` with `media: { input: public/uploads, output: /uploads }` and content entries:
  - `news` — `type: collection`, `path: src/content/news`, `format: yaml-frontmatter`, `filename: "{year}-{month}-{day}-{primary}.md"`, `view.fields: [title, date]`, fields: `title` (string, required, label "Naslov (CG)"), `date` (date, required, format `yyyy-MM-dd`), `summary` (text, required), `body` (rich-text, label "Tekst (CG)"), `image` (image), `imageAlt` (string, label "Opis slike"), `gallery` (object list: `src` image, `alt` string), `featured` (boolean), `draft` (boolean, label "Nacrt — ne objavljuj"), `en` (object: `title`, `summary`, `body`; label "English (optional)").
  - `settings`, `board`, `documents`, `links` — `type: file`, `format: json`, paths `src/data/*.json`, fields mirroring Task 2 schemas (`web3formsKey` and `cfAnalyticsToken` omitted from the CMS form).
  - `pages-<id>` — `type: file` for each of the six page JSONs, fields `me`/`en` objects (`title`, `intro`, `body` rich-text) plus `goals`/`steps` lists where present.

- [ ] **Step 1: Write failing test** `tests/unit/cms-config.test.ts` (parse with `yaml` dev dep): every `path` exists in the repo; news field names ⊆ news schema keys ∪ `{body}`; required news fields `title, date, summary` are `required: true`; each `type: file` entry's top-level field names equal the corresponding zod schema's keys minus the two omitted settings keys.
- [ ] **Step 2:** `npm test` → FAIL. Write `.pages.yml`. → PASS.
- [ ] **Step 3:** Write `docs/UREDNICI.md` in Montenegrin: prijava (app.pagescms.org), nova vijest korak po korak, prevod na engleski (opciono, kako se ne prikazuje bez prevoda), slike i opis slike, nacrt, izmjena uprave/kontakta/dokumenata/linkova, poziv novog urednika mejlom, šta raditi ako se sajt ne ažurira za 5 minuta (Cloudflare zadržava staru verziju; javiti Stefanu). No screenshots needed.
- [ ] **Step 4:** Commit `"Configure Pages CMS and add the editor guide"`.

### Task 8: Final copy and launch check

**Files:**
- Modify: `src/data/pages/*.json`, `src/data/settings.json`
- Create: `scripts/check-launch.mjs`, `src/content/news/<date>-novi-sajt-udruzenja.md` (as `draft: true` until launch)
- Test: `tests/unit/launch.test.ts`

**Interfaces:**
- Produces: `npm run check:launch`; exports `launchProblems(root: string): string[]`, problems: settings `email`, `address`, `phone`, `web3formsKey` empty; board has no member with a name; any page JSON text containing `TODO` or `…`; no non-draft news in `src/content/news`; any file under `public/uploads` named `fixture*`.

- [ ] **Step 1: Write failing test** `tests/unit/launch.test.ts`: on a temp copy of the repo's `src/data` + empty news dir, `launchProblems` lists `settings.email`, `settings.web3formsKey`, `board.empty`, `news.none`; after filling those in the temp copy → `[]`.
- [ ] **Step 2:** `npm test` → FAIL. Implement. → PASS.
- [ ] **Step 3:** Write the final ME and EN copy for all six page JSONs (about: history paragraph left as a marked gap if the founding year/history is not supplied, worded neutrally without dates; goals; membership eligibility and steps; seafarers intro; contact intro; privacy: what the forms collect, purpose, that data goes to the association's e-mail via Web3Forms, retention "dok traje postupak prijema, a za članove dok traje članstvo", right to deletion by e-mail). No invented facts (founding year, member counts, affiliations).
- [ ] **Step 4:** `npm test && npm run build && npm run test:e2e && npm run check:links` → PASS. `npm run check:launch` → expected FAIL listing only association-supplied data. Commit `"Write final site copy and add the launch check"`.

### Task 9: Deploy, CMS hookup, domain (with Stefan)

**Files:**
- Create: `docs/OBJAVA.md`
- Modify: `src/data/settings.json`, `src/data/board.json`, `src/data/documents.json`, `public/uploads/**` (association data as supplied)

- [ ] **Step 1:** Write `docs/OBJAVA.md` (Montenegrin): Cloudflare Pages project from GitHub repo (build `npm run build`, output `dist`, env `NODE_VERSION=22`); Pages CMS install for the repo; Web3Forms key registration with the association e-mail; DNS move: add site in Cloudflare, compare imported records with the current zone **record by record, especially MX, SPF/TXT, DKIM, autodiscover**, then change nameservers at the .me registrar; custom domains `captainsmontenegro.me` + `www` with a Redirect Rule `www → apex` (301).
- [ ] **Step 2 (Stefan):** Cloudflare Pages connected. Verify: the `*.pages.dev` URL serves `/`, `/en/`, `/vijesti` with 200 (`curl -sI`).
- [ ] **Step 3 (Stefan):** Pages CMS connected. Verify: an edit to `links.json` made in the CMS appears on the pages.dev site within 5 minutes; revert it.
- [ ] **Step 4:** Enter association data and Web3Forms key; un-draft the launch news. `npm run check:launch` → PASS. Real submission of both forms from pages.dev arrives in the association inbox (Stefan confirms).
- [ ] **Step 5:** Full manual pass: all routes, both languages, 360 px and desktop, light and dark. Commit `"Add association data for launch"`.
- [ ] **Step 6 (Stefan):** DNS moved. Verify: `https://captainsmontenegro.me/` and `/en/` 200 with valid certificate, `https://www.captainsmontenegro.me/x` → 301 to apex `/x`, `dig MX captainsmontenegro.me` matches the pre-move records, a test mail to the association address arrives.
