// Writes 12 archive news fixtures (ME + EN) so the news list needs a second page.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'news');
for (let n = 1; n <= 12; n++) {
  const dd = String(n).padStart(2, '0');
  writeFileSync(join(dir, `2025-01-${dd}-arhiva-${n}.md`), `---
date: "2025-01-${dd}"
title: Arhivska vijest ${n}
summary: Kratak opis arhivske vijesti ${n}.
en:
  title: Archive story ${n}
  summary: Short summary of archive story ${n}.
---
Tekst ${n}.
`);
}
