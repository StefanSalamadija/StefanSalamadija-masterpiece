import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { launchProblems } from '../../scripts/check-launch.mjs';

function copyOfSite(): string {
  const root = mkdtempSync(join(tmpdir(), 'launch-'));
  cpSync('src/data', join(root, 'src/data'), { recursive: true });
  mkdirSync(join(root, 'src/content/news'), { recursive: true });
  mkdirSync(join(root, 'public/uploads'), { recursive: true });
  return root;
}
const editJson = (file: string, fn: (d: any) => void) => {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  fn(d);
  writeFileSync(file, JSON.stringify(d));
};

describe('launchProblems', () => {
  test('lists the data the association still has to supply', () => {
    const problems = launchProblems(copyOfSite());
    for (const p of ['settings.email', 'settings.address', 'settings.phone', 'settings.web3formsKey', 'board.empty', 'news.none']) {
      expect(problems).toContain(p);
    }
  });

  test('flags placeholder text and fixture files', () => {
    const root = copyOfSite();
    editJson(join(root, 'src/data/pages/about.json'), (d) => { d.me.body = 'TODO istorijat'; });
    writeFileSync(join(root, 'public/uploads/fixture.jpg'), 'x');
    const problems = launchProblems(root);
    expect(problems).toContain('pages.about.placeholder');
    expect(problems).toContain('uploads.fixture');
  });

  test('is satisfied once everything is filled in', () => {
    const root = copyOfSite();
    editJson(join(root, 'src/data/settings.json'), (d) => {
      Object.assign(d, { email: 'info@example.me', address: 'Ulica 1, Kotor', phone: '+382 32 000 000', web3formsKey: 'k' });
    });
    editJson(join(root, 'src/data/board.json'), (d) => { d.members[0].name = 'Kap. Ime Prezime'; });
    writeFileSync(join(root, 'src/content/news/2026-12-20-novi-sajt.md'), '---\ndate: "2026-12-20"\ntitle: Novi sajt\nsummary: S\n---\nTekst\n');
    expect(launchProblems(root)).toEqual([]);
  });

  test('a draft does not count as published news', () => {
    const root = copyOfSite();
    writeFileSync(join(root, 'src/content/news/2026-12-20-novi-sajt.md'), '---\ndate: "2026-12-20"\ndraft: true\ntitle: Novi sajt\nsummary: S\n---\n');
    expect(launchProblems(root)).toContain('news.none');
  });
});
