# Hospital Tycoon: Pixel Clinic: överlämning (21 dec 2026, kväll)

## Läget
- **1.0 (bygge 1) är inskickad till App Review** 21 dec cirka 20:40: inskick 60324349, AFTER_APPROVAL, med alla 6 köp i samma inskick.
  Byggt hemma (xtool/WSL, byggkön bygg:282). inskickskoll gav 0 fel och 0 varningar.
- **TestFlight:** bygget är VALID och IN_BETA_TESTING i den interna gruppen «Intern». Carl stod som INVITED, så inbjudan
  skickades igen. Kör `node D:/GamesProjects/mobilfabriken/app/tools/asc-testflight.mjs --bundle io.eightbitcat.hospitaltycoonpixelclinic`
  och kolla att han står som ACCEPTED/INSTALLED.
- **Apprapporten för 1.0** är inte beställd än. Beställ den i tornet (`POST /api/rapport`, se rules/rapport.md och appstore.md)
  när Carl står som ACCEPTED. Tornet kan också göra det.
- **ASC:**
  - namn, undertitel och texter på 15 språk, med 5 bilder per språk (6,9 tum; Apple skalar ner till 6,5 tum);
  - granskningsnoten (6 guidesteg, köpen, notiserna);
  - App Privacy (7 rader, publicerad);
  - köpen kaffekassa 0.99, startpaket 1.99, guldstetoskop 4.99, helikopter 5.99, diamanthog 9.99 och
    helasjukhuset 24.99, alla med översättningar och granskningsbild.
- **Server:** Cloudflare Worker «clinic» på clinic.8bitcat.io, med push på 15 språk. `node server/test.mjs` ger GODKÄNT.
- **GitHub:** 8bitcat/hospital-tycoon-pixel-clinic, Pages på master. Pusha med `bash tools/push.sh origin master`, som använder
  8bitcat-token och inte byter gh-konto.

## Nästa steg
1. **Ljudet:** job-000356 (`tools/ljud/hc_kedja.sh`) gör musik i 3 låtar och sedan 16 effektljud. Låt 1 och 2 var klara 20:31.
   När kedjan är klar committar `tools/ljud/hc_commit.sh` bara `spel/audio/` och säger till Carl.
   Vakten skriver var 5:e minut i `tools/ljud/ut/vakt.log`.
2. **1.0.1 = musiken och ljuden som självuppdatering**, men **först när 1.0 är READY_FOR_SALE**. Ingen självuppdatering
   (OTA) medan versionen granskas (App Store-läget 21 dec). Lyssna först igenom ljuden, kör `cd spel && node testa.cjs`
   och sedan `node tools/slapp.mjs 1.0.1 "Musik och ljud"`. Det bumpar VERSION, packar
   `app-paket/hospital-1.0.1.zip`, skriver `version.json` i repots rot, taggar och pushar. Appen hämtar paketet vid nästa start.
3. Om Apple avvisar: läs svaret, rätta och bygg igen med
   `jobb.mjs ny --ko bygg …` och `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/hospital-tycoon-pixel-clinic/ios-linux/bygg.sh hospital 1.0 --bygge <n+1>`.
   Kör sedan `node asc/asc-app.mjs bygge` och `node asc/asc-app.mjs skicka`.

## Bra att veta
- **Likhetskollen:** Hotel 27 % (gränsen är 30 %). **Dela ingen mer kod med Hotel.**
- **Vårdkorset är grönt överallt** (VARD i grafik.js), eftersom Röda korset är ett skyddat märke. Använd aldrig KORS till ett kors.
- **Spelets test:** `cd spel && node testa.cjs [--snabb] [--lang de] [--stor]`. Den följer guiden med `window.SPEL.guideMal()`.
  Bilderna hamnar i `spel/bilder/`, som git ignorerar.
- **App Store-bilderna:** `node tools/storebilder.cjs alla` och `node tools/storebilder.cjs iap`.
  Uppladdning: `node asc/asc-app.mjs bilder --om`, där md5-kontrollen hoppar över färdiga set.
  Den delade ASC-nyckeln ger ofta 429. Vänta då 20 minuter och kör en sak i taget.
- **Texter:** `node tools/texter.mjs` och sedan `node tools/i18n-koll.mjs`, som ska ge 0 fel på 13 språk.
  Tecknet ✓ finns inte i pixeltypsnittet.
- **Besluten** står i BESLUT.md: K1–K27, guiden med 6 steg, ljudet efter 1.0, de gröna korsen och planlösningen.
