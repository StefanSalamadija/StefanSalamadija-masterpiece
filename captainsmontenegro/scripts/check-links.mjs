// Fail when an internal href/src in the built HTML points at a file that does not exist.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? process.env.OUT_DIR ?? 'dist';

function* html(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* html(p);
    else if (p.endsWith('.html')) yield p;
  }
}

/** Does a site path resolve to a file under root, the way Cloudflare Pages serves it? */
export function resolves(path, base = root) {
  const clean = decodeURI(path.split(/[?#]/)[0]);
  if (clean === '' || clean === '/') return existsSync(join(base, 'index.html'));
  const p = join(base, clean);
  return [p, `${p}.html`, join(p, 'index.html')].some((f) => existsSync(f) && statSync(f).isFile());
}

const broken = [];
for (const file of html(root)) {
  const text = readFileSync(file, 'utf8');
  for (const [, url] of text.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (!url.startsWith('/') || url.startsWith('//')) continue;
    if (!resolves(url)) broken.push(`${file.slice(root.length)} → ${url}`);
  }
}
if (broken.length) {
  console.error(`check-links: ${broken.length} broken link(s):\n` + broken.join('\n'));
  process.exit(1);
}
console.log('check-links: all internal links resolve');
