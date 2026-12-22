# Hospital Tycoon: Pixel Clinic: överlämning (22 dec 2026, cirka 21:10)

## Läget nu
- **1.0 (bygge 1) är hos App Review:** WAITING_FOR_REVIEW, AFTER_APPROVAL, inskick 60324349, med alla 6 köp. Rör inte inskicket.
- **TestFlight: 1.0 (3)** med all ny grafik, musik, ljud och läsbara siffror. VALID, IN_BETA_TESTING, Carl INSTALLED.
  Byggena job-000436 (bygge 2) och job-000441 (bygge 3) är klara. Bygge 2 är ersatt av 3. Inget jobb körs.
- **Omritningen är klar**, mergad till master och pushad. Carl har fått klart-notisen, och rapportsessionen har kvitterat.
  Före och efter: https://kingensdator.taildec823.ts.net/rapport/hospital-tycoon-pixel-clinic-omritning/

## När jag väcks
1. **1.0 är READY_FOR_SALE – gör båda, i den här ordningen:**
   1. Självuppdatering: `cd spel && node testa.cjs` (ska ge «inga fel»), sedan `node tools/slapp.mjs 1.0.1 "Ny grafik, musik och ljud"` från roten.
      Kolla att `https://8bitcat.github.io/hospital-tycoon-pixel-clinic/version.json` svarar med 1.0.1. Kör klart.mjs en gång (`--typ slappt`).
      Det är första släppet med slapp.mjs, och hämtningen på en telefon är inte provad.
   2. Ny appversion 1.1 direkt, eftersom ikonen och App Store-bilderna visar den gamla grafiken: bygg, ladda upp `app/store/skarmbilder/`
      (15 språk × 5) och `app/store/iap/granskning.jpg`, koppla bygget och skicka in. Läs `D:/GamesProjects/NAMNVAL.md` och `APPLE-FEL.md` först.
2. **Apple avvisar 1.0:** läs svaret, rätta och skriv en rad i BESLUT.md. Räcker det med det som redan är byggt: koppla bygge 3, ladda upp de nya
   bilderna och skicka in igen (`node asc/asc-app.mjs bygge`, `bilder --om`, `skicka`). Behövs ny kod: bygg 1.0 bygge 4 via byggkön
   (`jobb.mjs ny --ko bygg …`, sedan `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/hospital-tycoon-pixel-clinic/ios-linux/bygg.sh hospital 1.0 --bygge 4`).
3. **Så länge 1.0 granskas:** ingen självuppdatering. Nya ändringar byggs bara till TestFlight, nästa bygge är 4.

## Öppna frågor
- Inga beslut väntar på Carl.
- Apprapporten för 1.0 är klar (22 dec): https://kingensdator.taildec823.ts.net/rapport/hospital-tycoon-pixel-clinic/ . Beställ den inte igen. Vänta på Carls val av förslag. Börja med personalens plats (u1, u2). Så länge 1.0 granskas byggs ändringar bara till TestFlight som bygge 4, inte som självuppdatering. Verktyg: `kontrolltorn/app/rapporter/_verktyg/hospital/`.
- Nysljudet är syntljud. Ett nytt (cirka 0,5 s) kan göras med `tools/ljud/gen_hc_sfx.py`. Det brådskar inte.

## Var bevisen finns
- **BESLUT.md:** alla val, även omritningen och typsnittet.
- **Test:** `cd spel && node testa.cjs [--snabb] [--lang de] [--stor]` gav «inga fel» på sv, en och de (stor) den 22 dec, efter sista kodändringen.
- **Likhetskollen:** kör mot `<spelet>/spel`, inte roten. 20 % som mest, Hotel 11 %. Gränsen är 30 %. **Dela ingen mer kod med Hotel.**
- **Server:** clinic.8bitcat.io, där `node server/test.mjs` ska ge GODKÄNT.

## Bra att veta
- Vårdkorset är grönt överallt (VARD i grafik.js), eftersom Röda korset är ett skyddat märke. Använd aldrig KORS till ett kors.
- Den delade ASC-nyckeln ger ofta 429. Vänta då 20 minuter och kör en sak i taget. `asc-app.mjs bilder --om` hoppar över färdiga set (md5).
- Texter: `node tools/texter.mjs` och sedan `node tools/i18n-koll.mjs`, som ska ge 0 fel på 13 språk. Tecknet ✓ finns inte i pixeltypsnittet.
- Pusha alltid med `bash tools/push.sh origin master`, som använder 8bitcat-token och inte byter gh-konto.
- Grafiken ligger i `spel/js/rita/`. `grafik.js` exporterar bara vidare. Regler i `spel/GRAFIK.md`.
- Typsnittet är rättat med `tools/femman.py` (5, 2, B och Z). Byt inte tillbaka till originalet.
- Bilder: `node tools/storebilder.cjs <språk>|iap`, `node tools/ikon.cjs`, `node tools/scen.cjs . efter`, tornsidan `python tools/omritsida.py`.
