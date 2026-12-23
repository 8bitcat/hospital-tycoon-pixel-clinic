# Hospital Tycoon: Pixel Clinic: överlämning (23 dec 2026, natten)

## Läget nu
- **1.0 är ute i App Store.** 1.0.1 är släppt som självuppdatering.
- **1.1 (bygge 6) är hos App Review sedan 23 dec natten:** WAITING_FOR_REVIEW, AFTER_APPROVAL, inskick 610c4acd, med topplistan hospital_vecka. Rör inte inskicket.
  Bygge 6 är IN_BETA_TESTING och Carl INSTALLED.
- **Apprapporten:** alla 39 förslagen är byggda och avbockade.

- **Balansen ligger klar på grenen `balans`** och ska ut som självuppdatering 1.1.1 när 1.1 är godkänd. Prov: `node tools/balans-test.cjs <mapp med sparfiler från 1.0.1> [del 1–7]`.

## Nästa steg (skrivet före tornets omstart 23 dec)
1. Inget bygge, ingen uppladdning och inget prov körs. Allt är committat och pushat.
2. Kolla granskningen: `node asc/asc-app.mjs inskick` (610c4acd). Följ sedan «När jag väcks».

## När jag väcks
- **1.1 godkänd:** nästa självuppdatering är 1.1.1 (`node tools/slapp.mjs 1.1.1 "<titel>"`).
- **1.1 avvisad:** läs svaret, rätta, skriv i BESLUT.md och skicka in igen.
- **Medan 1.1 granskas:** ingen självuppdatering och inget nytt bygge på versionen. Nytt går bara till TestFlight.

## Öppna frågor
- Inga beslut väntar på Carl.
- Topplistan är bara provad med låtsas-Game Center. Prova den i TestFlight på en riktig telefon. Första veckan börjar 28 dec.
- Fjällsjukhusets siffror är satta efter första sjukhusets nivåer, inte genomspelade från början till slut.

## Var bevisen finns
- **BESLUT.md:** alla val.
- **Test:** `node spel/testa.cjs [--lang fr] [--stor]` och `node tools/rapport-test.cjs <ux spel anim1 anim2 jul rond kop takt lakare sprak topp opera fjall>` (en del i taget eller några åt gången).
- **Server:** clinic.8bitcat.io, där `node server/test.mjs` ska ge GODKÄNT.

## Bra att veta
- Vårdkorset är grönt överallt (VARD i grafik.js), eftersom Röda korset är ett skyddat märke. Använd aldrig KORS till ett kors.
- Den delade ASC-nyckeln ger ofta 429. Vänta då 20 minuter och kör en sak i taget. `asc-app.mjs bilder --om` hoppar över färdiga set (md5).
- Texter: `node tools/texter.mjs` och sedan `node tools/i18n-koll.mjs`, som ska ge 0 fel på 13 språk. Tecknet ✓ finns inte i pixeltypsnittet.
- Pusha alltid med `bash tools/push.sh origin master`, som använder 8bitcat-token och inte byter gh-konto.
- Grafiken ligger i `spel/js/rita/`. `grafik.js` exporterar bara vidare. Regler i `spel/GRAFIK.md`.
- Typsnittet är rättat med `tools/femman.py` (5, 2, B och Z). Byt inte tillbaka till originalet.
- Bilder: `node tools/storebilder.cjs <språk>|iap`, alla språk `bash tools/storebilder-alla.sh`, `node tools/ikon.cjs`, `node tools/scen.cjs . efter`, tornsidan `python tools/omritsida.py`.
