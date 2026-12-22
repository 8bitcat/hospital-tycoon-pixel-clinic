# Hospital Tycoon: Pixel Clinic: överlämning (22 dec 2026)

## Omritningen (22 dec) – läs detta först
- All grafik är omritad och mergad till master. TestFlight har **1.0 (2)** med ny grafik och ljud. 1.0 bygge 1 är kvar hos App Review, orört.
- **När 1.0 är READY_FOR_SALE, gör båda:**
  1. Självuppdatering: `cd spel && node testa.cjs`, sedan `node tools/slapp.mjs 1.0.1 "Ny grafik, musik och ljud"` från roten. Detta ersätter punkt 1 under «När jag väcks».
  2. Ny appversion direkt, eftersom appikonen och App Store-bilderna visar den gamla grafiken: bygg med högre version än självuppdateringen (1.1),
     ladda upp `app/store/skarmbilder/` (15 språk × 5) och `app/store/iap/granskning.jpg`, koppla bygget och skicka in.
- **Om Apple avvisar 1.0:** koppla bygge 2, som redan finns, ladda upp de nya bilderna och skicka in igen.
- Nya bilder: `node tools/storebilder.cjs <språk>`, ikon och startbild: `node tools/ikon.cjs`, bilder av ett fullbyggt sjukhus: `node tools/scen.cjs . efter`.

# Överlämningen från 21 dec

## Läget nu
- **1.0 (bygge 1) är hos App Review.** Inskickad 21 dec cirka 20:40, inskick 60324349, AFTER_APPROVAL, med alla 6 köp i samma inskick.
  **Den här sessionen väntar bara på Apple.** Inget arbete pågår, och inga bakgrundsskal, vakter eller köjobb finns kvar
  (byggjobb job-000364 och ljudjobb job-000356 är båda klara och släppta i köerna).
- **TestFlight:** bygget är VALID och IN_BETA_TESTING i gruppen «Intern». Carl stod som INVITED kl. 20:38, så inbjudan skickades igen.
- **Ljudet är klart** men inte med i 1.0: 3 låtar och 13 effekter i `spel/audio/` (2eb7160 och 23b56bb, pushat).
  Nysljudet (0,13 s) underkändes och togs bort, så nysningen spelar syntljud.
- **GitHub:** 8bitcat/hospital-tycoon-pixel-clinic, allt pushat. Pages på master, där privacy och support svarar 200.

## När jag väcks
1. **När 1.0 är READY_FOR_SALE:** släpp ljudet som självuppdatering. Kör `cd spel && node testa.cjs` (ska ge «inga fel»)
   och sedan `node tools/slapp.mjs 1.0.1 "Musik och ljud"`. Det bumpar VERSION i spel/js/config.js, packar
   `app-paket/hospital-1.0.1.zip`, skriver `version.json` i repots rot, taggar v1.0.1 och pushar med tools/push.sh.
   Kolla att `https://8bitcat.github.io/hospital-tycoon-pixel-clinic/version.json` svarar med 1.0.1. Kör sedan
   `klart.mjs --typ musik`. **Ingen självuppdatering medan en version är hos Apple** (App Store-läget 21 dec).
   slapp.mjs är nytt (kopierat från Car Wash och anpassat). Paketeringen är provkörd, men hämtningen på en telefon är inte provad.
2. **Om Apple avvisar:**
   - läs svaret, rätta det och skriv en rad i BESLUT.md;
   - registrera bygget med `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg --session "Hospital Tycoon: Pixel Clinic" --jobb "Hospital Tycoon 1.0 bygge 2" --tid "~25 min"`;
   - kör det med `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/hospital-tycoon-pixel-clinic/ios-linux/bygg.sh hospital 1.0 --bygge 2`;
   - koppla bygget och skicka in igen med `node asc/asc-app.mjs bygge` och `node asc/asc-app.mjs skicka`.
   Bygge 2 får då med ljudet direkt.
3. **TestFlight:** kör `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.hospitaltycoonpixelclinic`.
   Står Carl som ACCEPTED/INSTALLED och finns ingen rapport än, beställ apprapporten för 1.0 i tornet
   (`POST http://127.0.0.1:7377/api/rapport`, se rules/rapport.md). Tornet kan också göra det.

## Öppna frågor
- Ett nytt nysljud (cirka 0,5 s) kan göras med `tools/ljud/gen_hc_sfx.py` i grafikkortets kö, till exempel till 1.0.1 eller 1.0.2. Det brådskar inte.
- Inga beslut väntar på Carl.

## Var bevisen finns
- **BESLUT.md:** alla val, bland annat K1–K27, guiden med 6 steg, de gröna vårdkorsen, planlösningen och ljudet efter 1.0.
- **Bygget:** loggen sa «inskickskoll: 0 fel, 0 varningar», «1.0 (1) VALID» 19:37 Apple-tid och «inskickad till App Review: 1.0 med bygge 1».
- **Köpen:** alla 6 är READY_TO_SUBMIT på 15 språk med granskningsbild (app/store/iap/granskning.jpg).
- **ASC:** 15 språk med 5 bilder vardera (6,9 tum, app/store/skarmbilder/), granskningsnoten och App Privacy (7 rader, publicerad).
- **Likhetskollen:** Hotel 27 % som mest (gränsen är 30 %). **Dela ingen mer kod med Hotel.**
- **Test:** `cd spel && node testa.cjs [--snabb] [--lang de] [--stor]` ger «inga fel». Bilderna hamnar i spel/bilder/, som git ignorerar.
- **Server:** clinic.8bitcat.io, där `node server/test.mjs` ger GODKÄNT.

## Bra att veta
- Vårdkorset är grönt överallt (VARD i grafik.js), eftersom Röda korset är ett skyddat märke. Använd aldrig KORS till ett kors.
- Den delade ASC-nyckeln ger ofta 429. Vänta då 20 minuter och kör en sak i taget. `asc-app.mjs bilder --om` hoppar över färdiga set (md5).
- Texter: `node tools/texter.mjs` och sedan `node tools/i18n-koll.mjs`, som ska ge 0 fel på 13 språk. Tecknet ✓ finns inte i pixeltypsnittet.
- Pusha alltid med `bash tools/push.sh origin master`, som använder 8bitcat-token och inte byter gh-konto.
