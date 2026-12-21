# Beslut – Hospital Tycoon: Pixel Clinic

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

## 2026-12-21 – start
- Startsignalen från tornet kom via SendMessage kl. 17:2x. Sessionen heter «Hospital Tycoon: Pixel Clinic» och står i `kontrolltorn/sessioner.json`.
- Namnet var redan reserverat: «Hospital Tycoon: Pixel Clinic», Apple ID **6850293039**, bundle-id `io.eightbitcat.hospitaltycoonpixelclinic`. Grunden är satt med `asc/asc-app.mjs grund`: Games → Simulation/Casual, 4+ (alla 26 fält uttryckligen), gratis med Sverige som basland, 174 länder utom Kina, push på App ID:t och AFTER_APPROVAL. DSA = false (`apple-webb.rb dsa`).
- Byggkedjan (app/, asc/, ios-linux/, server/, tools/) och klientmodulerna stats8, flerspel8, vanner, plattform, ljud, i18n, kit och figur är kopierade från Hotel Tycoon: Pixel Resort, som har gått hela vägen till inskick. Själva spelet (data.js, spel.js, grafik.js, menyer och texter) skrivs nytt. Konceptets förslag att utgå från Pixel Pizzas motor följs inte: Burger Tycoon fick 4.3-avslag för att det var en gaffel av Pixel Pizza.
- Servern blir `clinic.8bitcat.io` (Cloudflare Worker «clinic»), med samma kontrakt som hotellets server.
- Grafikstil: pixel enligt konceptet och Carls kommentar, alltså Drömgården-stilen. `kit.js` och `figur.js` är oförändrade från dromgarden-app. En Fable-agent ritar all grafik i kod mot kontraktet `spel/GRAFIK.md`.
- **Egen layout mot 4.3:** Hotel och Fitness har samma HUD (stjärnor, mynt, diamanter, gåva och meny i en rad) och samma tre rektangulära knappar nederst. Sjukhuset får en journaltavla överst med nivån, stjärnmätaren och EKG-linjen, en mintgrön bricka nederst med fyra runda knappar (Bygg, Personal, Butik, Mer, som i konceptets skiss) och sidoknappar till vänster.
- **Egen spelmekanik (App Store-lägets brief):** rum med väggar och en dörr placeras på ett rutnät, och sakerna ställs ut i rummen. Patienterna går en väg genom rummen efter sin diagnos (reception → väntrum → undersökning → till exempel röntgen → gips), med vägsökning genom dörrarna. Det finns harmlösa och lite tokiga sjukdomar (Snuva, Prickfeber, Kastrullhuvud, Glödlampsmage), en samlarbok med en sällsynt patient om dagen, akutfall med ambulans från nivå 6 och veckans säsong (influensavecka, sportlov, pollenvecka, godisvecka). Inget blod och inga riktiga medicinska råd (4+).
- **Tio nivåer (Carls kommentar):** från Hörnmottagningen (8×9 rutor) till Ljungby Hamns sjukhus (16×27). Varje nivå har tre mål och låser upp nya rumstyper. Rummen kan byggas ut i fyra storlekar (större väntrum, fler sängar), och utrustningen finns i tre nivåer (Enkel, Bättre, Lyx). Allt står i `spel/js/data.js`.
- Konceptets «fem våningar» blir de tio nivåerna, eftersom Carl bad om tio vid släppet.
- Köpen följer betalplanen i KONCEPT.md: Startpaketet $1.99 (19 kr), Guldstetoskop $4.99 (49 kr), Ambulanshelikopter $5.99 (59 kr), Diamanthög $9.99 (99 kr, förbrukas) och Hela sjukhuset $24.99 (249 kr). Kaffekassan $0.99 (förbrukas) läggs till, så att prisstegen har ett köp på högst $0.99 (G3). Inga slumplådor och ingen reklam.

## 21 dec, kväll – grafiken och första genomspelningen
- Korset på fasaden, i appikonen, på ambulansen och på helikoptern är grönt i stället för rött. Det röda korset på vitt
  är ett skyddat emblem (Genèvekonventionerna), och Apple brukar avslå appar som använder det.
- Startrummen står en rad upp från nederkanten, så att nedersta golvraden är en korridor från entrén. Förut låg
  receptionens och väntrummets dörrar mot gatan, och patienterna kunde inte gå in.
- Provrummet i kanRum har ett positivt id (999999). Med −99 räknade vägsökningen det inte som ett rum, och inga nya
  rum gick att placera.
- Guidens textruta räknar höjden från de riktiga radbrytningarna.
- Testet `spel/testa.cjs` följer guidens eget mål (`window.SPEL.guideMal()`) och spelar alla sex stegen utan fel.
