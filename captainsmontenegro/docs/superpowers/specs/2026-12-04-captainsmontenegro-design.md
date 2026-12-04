# Novi sajt captainsmontenegro.me — plan (dizajn dokument)

Datum: 4. decembar 2026. Status: **čeka odobrenje**.

## 1. Zašto i za koga

Udruženje pomorskih kapetana Crne Gore je strukovno udruženje. Cilj mu je afirmacija pomorstva u Crnoj Gori i poboljšanje položaja pomoraca. Novi sajt treba da bude dostojanstvena „službena adresa“ udruženja i da služi četirima grupama:

- **postojećim članovima**: vijesti, događaji, dokumenti;
- **budućim članovima**: ko može da se učlani, kako, i online pristupnica;
- **institucijama i partnerima**: ko je udruženje, ko ga vodi, šta zastupa;
- **javnosti i medijima**: stavovi, saopštenja, kontakt.

Kad je sajt uspješan: izgleda kao ozbiljna institucija, vijesti se objavljuju bez programera, a pristupnice stižu na mejl.

## 2. Ciljevi, ne-ciljevi, anti-ciljevi

**Ciljevi (verzija 1)**
- Dvojezičan sajt (crnogorski je glavni, engleski je drugi) u izgledu odobrenog prototipa.
- Vijesti koje urednik sam unosi kroz admin panel, sa naslovnom slikom i po želji galerijom fotografija.
- Online pristupnica i kontakt forma koje stižu na mejl udruženja.
- Sav sadržaj se mijenja kroz admin panel: uprava, kontakt, dokumenti (PDF), korisni linkovi i tekstovi stranica.
- Sajt radi na domenu captainsmontenegro.me i na www verziji, sa HTTPS-om.

**Ne-ciljevi (svjesno izostavljeno, može kasnije)**
- Zatvoreni dio za članove sa lozinkom.
- Online plaćanje članarine.
- Oglasi za posao kao posebna sekcija (*moj prijedlog: kasnije; dodaje se lako*).
- Kalendar sa prijavama na događaje (događaji se objavljuju kao vijesti).
- Newsletter i treći jezik.

**Anti-ciljevi (ovo bi bio neuspjeh i kad sajt „radi“)**
- Sajt koji urednik ne zna sam da ažurira, pa vijesti stanu.
- Izmišljeni podaci na živom sajtu: probna imena, lažne vijesti, neprovjerene tvrdnje.
- Mjesečni troškovi ili održavanje koje udruženje ne može da isprati.
- Prebacivanje domena koje prekine mejl udruženja.

## 3. Ograničenja

- Udruženje nema postojeći materijal: tekstove pišem ja, a udruženje ih pregleda i odobrava prije objave.
- Podatke o upravi, kontakt, logo i fotografije dostavlja udruženje. Dok ih nema, sajt ne ide na domen.
- Trošak treba da bude nula, osim domena koji se već plaća.
- Za sada je jedan urednik (Stefan), a kasnije se dodaje još neko bez tehničkog znanja.
- Stari sajt nije dostupan iz radnog okruženja, pa se ništa sa njega ne prenosi.

## 4. Razmotreni pristupi

| Pristup | Prednosti | Mane |
|---|---|---|
| **Statičan sajt + Git CMS** (izabrano) | Brz, siguran, besplatan hosting, nema servera ni ažuriranja | Svaka izmjena je nova objava sajta (1–2 min); prvi urednik treba GitHub nalog |
| WordPress | Poznat admin panel | Plaćeni hosting, redovna bezbjednosna ažuriranja, sporiji |
| Wix / Squarespace | Najlakše uređivanje | 15–25 € mjesečno, sajt vezan za platformu |

Udruženje je izabralo **statičan sajt + CMS** jer je jeftin, brz i ne traži održavanje.

## 5. Šta je odlučeno

- **Izgled**: prema prototipu (tamnoplava, ivory i mesing; EB Garamond za naslove, Manrope za tekst; ilustracija Boke sa jedrenjakom).
- **Jezici**: crnogorski i engleski. Vijest je obavezna na crnogorskom, a engleski prevod je po želji. Vijest bez prevoda se na engleskoj verziji ne prikazuje.
- **Članski dio**: nema ga, sve je javno.
- **Forme**: pristupnica i kontakt forma šalju poruku na zvanični mejl udruženja. Za one koji vole papir ostaje i PDF pristupnica.
- **Urednici**: na početku Stefan, ostali se dodaju pozivnicom mejlom.
- **Kod**: novi privatni repozitorijum `captainsmontenegro` na Stefanovom GitHub nalogu (kasnije se može prenijeti udruženju).
- **Domen**: Stefan ima pristup DNS-u.

## 6. Kako se gradi (moje odluke, mogu se promijeniti)

**Tehnika**
- **Astro** (statički izlaz), bez JavaScript okvira na klijentu, osim sitnica: meni na telefonu i forme.
- Fontovi se poslužuju sa samog sajta (Fontsource), ne sa Google-a. Tako je sajt brži i nema slanja podataka trećim stranama.
- Slike koje urednik postavi Astro sam smanjuje i pretvara u WebP.

**Hosting: Cloudflare (besplatno)**
- Na početku sam predlagao Netlify. Njegov besplatni plan dozvoljava samo oko 20 objava mjesečno, a svako čuvanje u admin panelu je jedna objava, pa bi sajt mogao biti pauziran. Cloudflare nema to ograničenje i promet je neograničen.
- Svaka izmjena u repozitorijumu automatski pokreće objavu. Ako objava ne uspije, ostaje prethodna verzija sajta, pa sajt nikad ne „pukne“.

**Admin panel: Pages CMS** (besplatan, app.pagescms.org)
- Urednik se prijavljuje, otvori „Vijesti“, klikne „Nova“, popuni polja i sačuva. Sajt je ažuriran za 1–2 minuta.
- Stefan se prijavljuje GitHub nalogom. Ostale urednike poziva mejlom i njima GitHub nalog ne treba.
- Šta se uređuje:
  - **Vijesti**: datum, naslovna slika, galerija (po želji), naslov / kratki opis / tekst na CG (obavezno) i na EN (po želji), oznaka „istaknuto“.
  - **Uprava**: lista (ime, funkcija, fotografija, redoslijed).
  - **Dokumenti**: lista (naziv CG/EN, PDF fajl).
  - **Korisni linkovi**: lista (naziv, opis CG/EN, adresa).
  - **Kontakt i opšta podešavanja**: adresa, mejl, telefon, društvene mreže, engleski naziv udruženja.
  - **Tekstovi stranica**: O nama, ciljevi, uslovi članstva, uvodi sekcija (CG i EN).

**Forme: Web3Forms** (besplatno, do 250 poruka mjesečno, što je i previše za udruženje)
- Poruka stiže na mejl udruženja. Zaštita od spama je skriveno polje (honeypot), a po potrebi se dodaje i provjera „nisam robot“.
- Posjetilac vidi jasnu potvrdu ili grešku. Nikad ne piše „poslato“ ako slanje nije uspjelo.

**Stranice i adrese**

| Crnogorski | Engleski | Sadržaj |
|---|---|---|
| `/` | `/en/` | Početna: uvod, ciljevi, 3 najnovije vijesti, poziv na članstvo |
| `/o-nama` | `/en/about` | Istorijat i ciljevi, uprava, dokumenti |
| `/vijesti` | `/en/news` | Sve vijesti, po 12 na stranici |
| `/vijesti/<naslov>` | `/en/news/<title>` | Jedna vijest sa galerijom i dugmadima za dijeljenje |
| `/clanstvo` | `/en/membership` | Ko može, koraci, pristupnica, PDF |
| `/za-pomorce` | `/en/for-seafarers` | Korisni linkovi i institucije |
| `/kontakt` | `/en/contact` | Podaci i kontakt forma |
| `/privatnost` | `/en/privacy` | Kako se čuvaju podaci iz formi |

- Prekidač jezika vodi na istu stranicu na drugom jeziku. Ako vijest nema prevod, vodi na spisak vijesti.
- **SEO**: naslov i opis za svaku stranicu, slika za dijeljenje na Facebooku i Viberu (naslovna slika vijesti), mapa sajta, oznake jezika (hreflang), stranica 404.
- **Pristupačnost**: kontrast, fokus za tastaturu, alt tekst slika (obavezno polje u CMS-u), dugmad dovoljno velika za prst.
- **Analitika**: Cloudflare Web Analytics (bez kolačića, bez banera). *Moj prijedlog, može i bez nje.*

**Domen**
- Prebacujemo DNS na Cloudflare (besplatno). Cloudflare sam preuzme postojeće zapise, a prije prebacivanja ručno provjeravamo mejl zapise (MX, SPF) da mejl udruženja ne stane.
- captainsmontenegro.me je glavna adresa, a www se preusmjerava na nju.

**Provjera kvaliteta**
- Pri svakoj objavi automatski: sajt se mora izgraditi bez greške, svi unutrašnji linkovi moraju raditi, a ništa ne smije izlaziti iz ekrana na telefonu.
- Prije puštanja na domen pregledam sve stranice na telefonu i kompjuteru, na oba jezika, u svijetloj i tamnoj temi, i testiram obje forme pravim slanjem.

## 7. Redosljed rada

1. Repozitorijum i kostur sajta u dizajnu prototipa, objava na besplatnoj probnoj adresi (`*.pages.dev`).
2. Sve stranice, sa mojim tekstovima i praznim mjestima za podatke udruženja.
3. Povezivanje admin panela i kratko uputstvo za urednike (na crnogorskom).
4. Forme (Web3Forms) i stranica o privatnosti.
5. Unos pravih podataka: uprava, kontakt, logo, fotografije, odobreni tekstovi.
6. Završna provjera, pa prebacivanje domena.

## 8. Šta treba od udruženja (do koraka 5)

- Tačan zvanični naziv (CG) i engleski naziv, ako postoji.
- Logo (ako postoji). Ako ne postoji, ostaje znak kompasa iz prototipa.
- Uprava: imena, funkcije i, po želji, fotografije.
- Adresa, zvanični mejl (na njega stižu forme) i telefon.
- Statut i ostali dokumenti u PDF-u.
- Nekoliko fotografija (događaji, članovi, brodovi).
- Godina osnivanja i kratka istorija, da tekst „O nama“ bude tačan.
- Da li je udruženje članica IFSMA ili neke druge međunarodne organizacije.

## 9. Šta treba od Stefana (koraci za koje treba vaš nalog)

Za svaki korak dobićete tačno uputstvo kad dođe na red. Svaki traje 2–5 minuta.

1. Napraviti prazan privatni repozitorijum `captainsmontenegro` na GitHub-u i dati Claude-u pristup.
2. Otvoriti besplatan Cloudflare nalog i povezati ga sa repozitorijumom (korak 1 redosljeda rada).
3. Prijaviti se na app.pagescms.org GitHub nalogom i dozvoliti pristup repozitorijumu (korak 3).
4. Registrovati zvanični mejl udruženja na Web3Forms i poslati mi javni ključ (korak 4). Ključ nije tajna i stoji u kodu forme.
5. Na kraju, kod registrara domena .me promijeniti nameserver-e na one koje da Cloudflare (korak 6).

## 10. Prepušteno izvođaču (sitne odluke)

Tačna struktura fajlova, nazivi komponenti, paginacija, izgled stranice 404, dugmad za dijeljenje (Facebook, LinkedIn, Viber, kopiraj link), redoslijed polja u CMS-u, sitne korekcije razmaka i veličina prema stvarnom sadržaju.
