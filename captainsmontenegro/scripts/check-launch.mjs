// Run before pointing the domain at the site: lists data the association still has to supply.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const readJson = (root, file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

const MESSAGES = {
  'settings.email': 'Kontakt: nedostaje zvanični e-mail udruženja.',
  'settings.address': 'Kontakt: nedostaje adresa.',
  'settings.phone': 'Kontakt: nedostaje telefon.',
  'settings.web3formsKey': 'Forme: nedostaje Web3Forms ključ (forme ne šalju poruke).',
  'board.empty': 'Uprava: nijedan član nema upisano ime.',
  'news.none': 'Vijesti: nema nijedne objavljene vijesti (nacrti se ne računaju).',
  'uploads.fixture': 'Mediji: u public/uploads je ostao testni fajl (fixture).',
};

/** Problem codes for `root` (the site folder); an empty list means ready for launch. */
export function launchProblems(root) {
  const problems = [];
  const settings = readJson(root, 'src/data/settings.json');
  for (const key of ['email', 'address', 'phone', 'web3formsKey']) {
    if (!String(settings[key] ?? '').trim()) problems.push(`settings.${key}`);
  }
  const board = readJson(root, 'src/data/board.json');
  if (!board.members.some((m) => String(m.name ?? '').trim())) problems.push('board.empty');

  const pagesDir = join(root, 'src/data/pages');
  for (const file of readdirSync(pagesDir).filter((f) => f.endsWith('.json')).sort()) {
    const text = readFileSync(join(pagesDir, file), 'utf8');
    if (/TODO|…|\.\.\./.test(text)) problems.push(`pages.${file.replace(/\.json$/, '')}.placeholder`);
  }

  const newsDir = join(root, 'src/content/news');
  const published = (existsSync(newsDir) ? readdirSync(newsDir) : []).filter((f) => f.endsWith('.md')).some((f) => {
    const match = readFileSync(join(newsDir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    return match && parse(match[1])?.draft !== true;
  });
  if (!published) problems.push('news.none');

  const walk = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : [d.name]);
  if (walk(join(root, 'public/uploads')).some((name) => name.startsWith('fixture'))) problems.push('uploads.fixture');
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = launchProblems(process.cwd());
  if (problems.length) {
    console.error('Sajt još nije spreman za domen:\n' + problems.map((p) => `- ${MESSAGES[p] ?? `Tekstovi: ${p} sadrži privremeni tekst.`}`).join('\n'));
    process.exit(1);
  }
  console.log('Sajt je spreman za domen.');
}
