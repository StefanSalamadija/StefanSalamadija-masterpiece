# captainsmontenegro.me

Sajt Udruženja pomorskih kapetana Crne Gore, na crnogorskom (`/`) i engleskom (`/en/`). Statičan Astro sajt, uređuje se kroz Pages CMS, a hostuje se na Cloudflare Pages.

- Za urednike: [docs/UREDNICI.md](docs/UREDNICI.md)
- Objava i domen: [docs/OBJAVA.md](docs/OBJAVA.md)
- Dizajn i plan: [docs/superpowers/specs](docs/superpowers/specs), [docs/superpowers/plans](docs/superpowers/plans)

## Razvoj

```bash
npm ci
npm run dev           # lokalno na http://localhost:4321
npm test              # unit testovi (Vitest)
npm run test:e2e      # testovi u pregledaču (Playwright, sa test-vijestima iz tests/fixtures)
npm run build         # izgradnja u dist/ (slike u dist/uploads se smanjuju na najviše 1600 px)
npm run check:links   # provjera unutrašnjih linkova u dist/
npm run check:launch  # da li su uneseni svi podaci prije puštanja na domen
```

Sadržaj: vijesti su u `src/content/news/*.md`, ostalo je u `src/data/*.json`, a mediji u `public/uploads/`.
