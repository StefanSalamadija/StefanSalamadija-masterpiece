# Objava sajta captainsmontenegro.me

Koraci za puštanje sajta u rad. Svaki traje nekoliko minuta. Koraci označeni sa **(Stefan)** traže vaš nalog. Ostalo radi Claude.

Prije domena (korak 6) mora proći provjera `npm run check:launch`, koja ne pušta sajt na domen dok nedostaju podaci udruženja.

## 0. Poseban repozitorijum

Sajt je trenutno u folderu `captainsmontenegro/` repozitorijuma Masterpiece. Pages CMS čita svoju konfiguraciju (`.pages.yml`) iz korijena repozitorijuma, pa sajt treba premjestiti u poseban repozitorijum:

1. **(Stefan)** Na <https://github.com/new> napravite **privatni** repozitorijum `captainsmontenegro`, potpuno prazan (bez README-a i licence).
2. **(Stefan)** Na <https://github.com/apps/claude/installations/select_target> dodajte taj repozitorijum Claude aplikaciji.
3. Claude prenosi sadržaj foldera u novi repozitorijum, zajedno sa istorijom izmjena (`git subtree split --prefix=captainsmontenegro`).

## 1. Cloudflare Pages (hosting)

1. **(Stefan)** Otvorite besplatan nalog na <https://dash.cloudflare.com/sign-up>.
2. **(Stefan)** **Workers & Pages** → **Create** → kartica **Pages** → **Connect to Git** → izaberite GitHub i repozitorijum `captainsmontenegro`.
3. **(Stefan)** Podešavanja izgradnje:
   - Production branch: `main`
   - Framework preset: `Astro`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. **(Stefan)** **Save and Deploy**. Za 1–2 minuta sajt je na adresi `captainsmontenegro.pages.dev` (ili sličnoj). Pošaljite tu adresu Claude-u.

Provjera (Claude): `/`, `/en/`, `/vijesti`, `/vijesti/2` i jedna vijest vraćaju 200, bez preusmjeravanja.

Svaka nova izmjena u repozitorijumu (iz admin panela ili od Claude-a) automatski pokreće novu objavu. Ako objava ne uspije, ostaje prethodna verzija sajta.

## 2. Pages CMS (admin panel)

1. **(Stefan)** Otvorite <https://app.pagescms.org> i prijavite se GitHub nalogom.
2. **(Stefan)** Instalirajte Pages CMS GitHub aplikaciju za repozitorijum `captainsmontenegro`, pa otvorite repozitorijum.
3. **(Stefan)** Probna izmjena: u **Korisni linkovi** promijenite jedan opis i sačuvajte. Za najviše 5 minuta izmjena treba da se vidi na `*.pages.dev` adresi. Zatim je vratite.

Uputstvo za urednike je u [UREDNICI.md](UREDNICI.md).

## 3. Web3Forms (prijem formi)

1. **(Stefan)** Na <https://web3forms.com> upišite **zvanični mejl udruženja** (na njega će stizati pristupnice i poruke) i zatražite Access Key.
2. **(Stefan)** Ključ stiže na taj mejl. Pošaljite ga Claude-u. Ključ nije tajna, jer je vidljiv u kodu forme, ali je vezan za taj mejl.
3. Claude upisuje ključ u `src/data/settings.json` (polje `web3formsKey`, u admin panelu skriveno).

Provjera: jedna prava pristupnica i jedna poruka sa `*.pages.dev` adrese stižu na mejl udruženja.

## 4. Podaci udruženja

Kroz admin panel ili Claude-u pošaljite:

- adresu, zvanični mejl i telefon (**Kontakt i podešavanja**);
- imena članova uprave i, po želji, fotografije (**Uprava**);
- statut i druge dokumente u PDF-u (**Dokumenti**);
- logo, ako postoji, i nekoliko fotografija;
- godinu osnivanja i kratku istoriju, ako želite da budu u tekstu „O nama“;
- tačan zvanični engleski naziv udruženja, ako postoji, i da li je udruženje članica IFSMA.

Na kraju se isključi **Nacrt** na vijesti „Pokrenut novi sajt udruženja“.

## 5. Završna provjera (Claude)

- `npm run check:launch` mora javiti „Sajt je spreman za domen.“
- Pregled svih stranica na oba jezika, na telefonu i kompjuteru, u svijetloj i tamnoj temi.

## 6. Domen captainsmontenegro.me

**Važno: mejl udruženja ne smije da stane.** Ako udruženje koristi mejl na ovom domenu, njegovi DNS zapisi moraju preći na Cloudflare neizmijenjeni.

1. **(Stefan)** Kod registrara domena .me otvorite DNS podešavanja i napravite snimak ekrana ili spisak **svih** postojećih zapisa: A, AAAA, CNAME, MX, TXT (posebno SPF `v=spf1…`, DKIM `…._domainkey`, DMARC `_dmarc`), kao i `autodiscover` i `autoconfig`.
2. **(Stefan)** U Cloudflare-u: **Add a domain** → `captainsmontenegro.me` → plan **Free**. Cloudflare sam preuzme postojeće zapise.
3. **(Stefan + Claude)** Uporedite zapis po zapis sa spiskom iz koraka 1. Dodajte sve što nedostaje. Mejl zapise (MX, TXT, DKIM) ostavite kao **DNS only** (siva oblačić ikonica).
4. **(Stefan)** Kod registrara zamijenite nameserver-e onima koje prikazuje Cloudflare. Aktivacija traje od nekoliko minuta do 24 sata.
5. **(Stefan)** U Pages projektu: **Custom domains** → dodajte `captainsmontenegro.me`, pa i `www.captainsmontenegro.me`.
6. **(Stefan)** **Rules** → **Redirect Rules** → pravilo: ako je hostname `www.captainsmontenegro.me`, preusmjeri (301) na `https://captainsmontenegro.me` uz istu putanju i parametre.

Provjera (Claude):

- `https://captainsmontenegro.me/` i `/en/` vraćaju 200 sa ispravnim sertifikatom;
- `https://www.captainsmontenegro.me/o-nama` vraća 301 na `https://captainsmontenegro.me/o-nama`;
- `dig MX captainsmontenegro.me` daje iste zapise kao prije prebacivanja;
- probni mejl na adresu udruženja stiže.

## Po želji: statistika posjeta

Cloudflare Web Analytics ne koristi kolačiće, pa ne treba baner za kolačiće. U Cloudflare-u: **Analytics & Logs** → **Web Analytics** → **Add a site**. Token pošaljite Claude-u, koji ga upisuje u `cfAnalyticsToken`.
