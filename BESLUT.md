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

## 21 dec, kväll – kontrollen K1–K27 före första inskicket
Provkört i Playwright vid 390×844 (sv, en) och 430×932 (de), som ny spelare, med notch och hemlinje (`?notch=1`).
- **K1** Alla tryckytor är minst 44×44 pt: `kn()` i ui.js gör små ytor större, och ✕ är 44 pt. **K2** HUD och brickan
  ligger innanför notch och hemlinje. **K3** Sidoknapparna har ord under sig (Gåva, Uppdrag, Journal, Kompisar, Veckan,
  Turbo). **K4** Inga fel i i18n-koll på 13 språk. Bredare ord är kortade där de ligger på knappar.
- **K5** Guidebubblan läggs under målet om det får plats, annars ovanför. Lappar ligger längst ner när en ruta är öppen.
  **K6** Långa listor tonas ut nedtill med «▼ N till». **K7** ✕ uppe till höger, «Hoppa över» i bubblans hörn.
- **K8** Ingen pausknapp. Spelet är ett lugnt idle-spel där tiden går även när appen är stängd, så paus skulle inte
  betyda något. Inställningarna (musik, ljud, notiser, språk, guiden) ligger samlade under Mer.
- **K9** Rutor som öppnas av sig själva (notisfrågan, välkommen tillbaka, erbjudandet) öppnas bara när ingen annan ruta
  är öppen och aldrig under guiden. **K10** Målraden visar nästa mål med siffror, till exempel «Bota 18 patienter 2/18».
- **K11** Låsta rum säger «Öppnar på nivå N». **K12** Nya rum byggs direkt från byggmenyn.
- **K13** Första passet (en, 390×844): guiden startar på 0,3 s, första patienten är botad på 8,8 s och guiden är klar
  på 30 s. Guidens patient går och behandlas fort, så ingen väntan blir längre än ~3 s. Inga akutfall eller temaveckor
  innan guiden är klar.
- **K14** Guiden går igenom receptionen, läkaren, att ställa ut en sak, att bygga ett rum och målen, och den slutar med
  att spelaren hämtar dagens gåva. **K15** Steg som pekar på något har ingen Nästa-knapp, och ett fel tryck skakar målet
  med röd ram.
- **K16** Rutor glider upp och tonas in på 0,2 s. **K17** Mynt från botade patienter och dagens gåva flyger i en båge till
  mynträknaren, som studsar. **K18** En ny nivå ger konfetti, ljud och nivårutan. Ett nytt rum står med byggställning
  tills det är klart.
- **K19** Patienterna kommer in från gatan genom entrén och rumsdörrarna, med gångcykel och riktning. **K20** Fel tryck
  ger nej-ljud och skakning.
- **K21** Händelserna `guide_steg_N`, `butik_oppnad` (med flik), `erbjudande_visat`, `kop_start`, `kop`, `kop_avbrutet`,
  `kop_fel` och `pengar_racker_inte` skickas.
- **K22** «För lite mynt» öppnar en ruta med det som saknas, gratisvägen, diamanter till mynt och Kaffekassan. Rutan
  visas en gång per pass och aldrig i guiden, och mynträknaren öppnar butiken. **K23** Ingen köpknapp i bristrutan
  under första passet. Startpaketet visas tidigast vid pass 3, på nivå 3, och Butik har en prick medan det gäller.
- **K24** Butiken visar erbjudandet överst. Alla sex köpen och Återställ köp syns utan att man rullar, vid 390×844.
- **K25** Prickar på Gåva, Uppdrag, Personal och Butik. **K26** Notisfrågan är en egen ruta efter guiden («Spelet kan
  säga till när väntrummet är fullt …»). **K27** Varje App Store-bild har en rubrik, och bild 1 visar sjukhuset med
  patienter.

## 21 dec, 20:30 – efter App Store-lägets granskning
- **Guiden har 6 steg** (regeln: 3–6). Välkomsttexten står nu i receptionssteget i stället för i ett eget steg med Nästa.
  Inga nya texter behövdes, eftersom båda texterna redan var översatta. testa.cjs ger «inga fel».
- **Språken stämmer:** spelet har 15 språk (en och sv i koden plus 13 språkfiler), samma 15 som i ASC.
- **Ljudet väntar inte på bygget** (App Store-läget). 1.0 byggs när ASC svarar igen. Är ljudkedjan job-000356 inte klar då,
  har 1.0 spelets syntljud (ljud.js spelar ett litet syntljud för varje fil som saknas, så spelet är aldrig tyst), och
  musiken och de riktiga ljuden släpps som självuppdatering efter 1.0 (`node tools/slapp.mjs 1.0.1 "…"`; capgo tar
  med hela webbmappen och därmed `audio/`). Vakten för job-000356 skriver var 5:e minut i tools/ljud/ut/vakt.log.
- **Inget mer delas med Hotel** (likhet 27 %, nära gränsen på 30 %).

## 21 dec, 21:40 – ljudet klart
- job-000356 är klar: 3 låtar och 13 effekter (2eb7160). Nysljudet blev 0,13 s, och urvalet underkände det. Det är borttaget ur
  manifestet, så nysningen spelar syntljudet (ljud.js) tills ett nytt nysljud görs. Ljuden går ut som självuppdatering
  1.0.1 när 1.0 är READY_FOR_SALE (HANDOVER.md).

## 22 dec – omritningen (OMRITNING.md)
- All grafik är omritad i kod i spelets egen stil: `spel/js/rita/{bas,glyfer,miljo,saker,figur,ui}.js`. `grafik.js` exporterar bara vidare.
  En bildpunkt är 2×2 CSS-punkter överallt, med mörka färgade konturer. Vårdkorset är fortfarande grönt.
- 1.0 ligger hos Apple, så inskicket är orört (bygge 1). Den nya grafiken ligger i TestFlight som **1.0 (3)**: VALID, IN_BETA_TESTING, Carl INSTALLED.
- Nya App Store-bilder på 15 språk, ny appikon och ny granskningsbild för köpen är gjorda men inte uppladdade, eftersom versionen granskas.
- Likhetskollen körs mot `<spelet>/spel` (roten ger 0 filer och säger därför inget): 20 % som mest (dromgarden-app), Hotel 11 %. Gränsen är 30 %.
- Tornsida med före och efter: https://kingensdator.taildec823.ts.net/rapport/hospital-tycoon-pixel-clinic-omritning/ (byggs med `python tools/omritsida.py`).
- Siffrorna 5 och 2 i Pixelify Sans såg ut som S eller 8 ($5.99 kunde läsas som $8.99), och B såg ut som G. 5, 2, B och Z är omritade med `tools/femman.py` (OFL-licensen tillåter det).
  Därför blev det bygge 3 i stället för bygge 2. Andra spel med samma typsnitt har samma fel.
- 2026-12-22: Apprapporten för 1.0 (3) är klar: https://kingensdator.taildec823.ts.net/rapport/hospital-tycoon-pixel-clinic/ (39 förslag, 37 som självuppdatering). Ingen kod ändrad.
  Största felet: personalen saknar plats i rummen och ställer sig i entrén (startrummets skrivbord står i vägen, och 7 av 8 i det möblerade nivå 5-sjukhuset). En nyanställd läkare i ett sådant rum gör rummet stängt tills appen startas om.

## Rapportens förslag byggs (22 dec 2026)

Alla 39 valda, en rad per del. Går ut i TestFlight 1.0 (4) medan 1.0 granskas.

- **u1 + u2:** Personalen får alltid en egen ruta i rummet. En sak som skulle ta den går inte att ställa ut, och gamla sparfiler får en sak flyttad. Guidens ruta ligger längst ner. Journal, Veckan och Kompisar ligger under Mer. Prov: `node tools/plats-test.cjs`.
- **u3 + m3:** Bygg-menyn säger «Får inte plats just nu», och «Ordna om golvet» flyttar rummen (gratis, ✗ lägger tillbaka). Receptionen stannar vid entrén. Nivå 6 är två rutor bredare, och nivå 7–10 är breddade så att golvet aldrig krymper. Prov: `node tools/plan-test.mjs`.
- **u4:** Lapparna bryts på rader och ligger mellan sidoknapparna. Långa texter visas längre.
- **u5:** «1 sittplats», nästa stol ligger klar efter ✓, och personalens ruta visas när man möblerar.
- **u6–u8:** «Dubbla mynt» i stället för «Populärast», inget löfte om att allt går att nå med mynt, två rader i Ny nivå, och «1 000 mynt för 20 diamanter» i ett tryck.
- **u9 + u10:** Säg upp frågar först med stjärnor och träningskostnad. Uppdragen visar «+6» med diamant.
- **m1 + m4:** Gångfart 62 och 12 000 mynt på nivå 5. Spelarboten, fyra körningar: nivå 2 tar 7–9 min (förut 24–61), nivå 5 30 min (60–68), nivå 6 klaras på 85–87 min (förut aldrig).
- **m2 + m5:** Lapp på rummet när tre väntar, med träna och bygg ett till. Arga visar rummet de väntade på, och Uppdrag räknar dem.
- **a1–a3:** Kön står på led och flyttar fram, stegen följer farten i turbo, och patienterna tonas in och ut på 0,3 s.
- **a4 + a5:** Ambulansen backar in i hallen genom en bred port, bakdörrarna öppnas och patienten rullas ut på en bår. Vaktmästaren har en mopp, och fläcken krymper.
- **a6 + a7:** Vid ny nivå flyttar sig väggarna steg för steg med damm, sedan kommer stjärnan och rutan. När ett rum är klart faller ställningen, lampan tänds och skylten studsar.
- **a8 + a9:** Glimt på saken och raden vid uppgradering, och den anställde hoppar till vid träning. Efter ett köp flyger diamanterna och dr Ingrid tackar med en lista på vad man fick.
- **s1:** Julveckorna 15 dec–6 jan: snö, ljusslingor, granar, tre julsjukdomar med egen rad i journalen, och apoteket betalar +25 %.
- **s2:** Tre botade ger en stjärna, tre stjärnor i en rad ger en prydnad till väntrummet (sex olika). Ny sällsynt sjukdom, Fnissfeber, så att julen får en hel rad.
- **s3 + p1:** Dagens rond visas när spelaren kommer tillbaka: botade, arga, längsta kön och ett förslag med knapp. Ett nytt besök räknas efter 30 min i bakgrunden.
- **s4:** Stora smittdagen från nivå 2, en gång om dagen, 3 min. Målet (14 + 4 per nivå) ger 20 diamanter, annars 5.
- **p2 + p5–p7:** Startpaketet visar innehållet utan nedräkning. Guldstetoskopet står i målrutan en gång per nivå med myntmål. Första turbon är gratis från nivå 2. Teman provas 10 s i det egna rummet före köp.
- **p3:** Nya händelser: minuter och arga per nivå, personal utan plats. `inget_golv` och köp per ruta fanns redan.
- **s5:** Tolv läkare med namn, utseende och specialitet. Vid anställning väljer spelaren bland tre, och «Dina läkare» samlar dem. Specialiteten gäller hela sjukhuset när läkaren har ett rum.

## 22 dec, natten – resten av rapporten
- **s6 Operera själv:** knappen «Operera!» visas ibland över operationssalen och akutrummet när någon behandlas. 15
  sekunder: plocka ut leksakerna, sy, sätt på plåstret. Det ger 25–75 % mer betalt. Hinner spelaren inte gör läkaren
  klart, utan avdrag. Lugn och rolig grafik utan blod, så att åldersgränsen 4+ håller.
- **s8 Topplistan** ligger i Game Center (veckolista, botade patienter) i stället för en egen server. Den kräver ingen
  inloggning i spelet och inga nya personuppgifter. Knappen göms om Game Center saknas.
- **p4 Butiksbilderna** är nytagna på 15 språk och utan jultema, eftersom de ska hålla hela året.
- **s7 Sjukhus nummer två, Snötoppen i fjällen:** öppnar när alla tre målen på nivå 10 är klara. Sex egna nivåer där
  rummen öppnas i en annan ordning, timmerväggar, snö och tre nya sjukdomar. Varje sjukhus har egna mynt. Diamanter,
  köp, journal, läkare och teman delas. Patienterna betalar dubbelt där, så att det går fortare än första gången.
  Sjukhuset man lämnar fortsätter tjäna mynt med samma tak som kassan. Nivån kompisarna ser räknas vidare från 10.
- **1.1 får med alla 39 förslagen.** s7 var tänkt som självuppdatering efter godkännandet, men den hann bli klar före inskicket.
- **Inskicket av 1.1 gjordes om en gång:** första inskicket (1a3b7414) saknade topplistan, så det drogs tillbaka efter några
  minuter och ersattes av 610c4acd med både appen och topplistan. Verktygen är rättade, ordningen står i asc-gamecenter.mjs.
- Namnet behålls (spelet finns inte i NAMNVAL.md). Inga priser är ändrade.

## 2026-12-23 – balansrundan (grenen balans, blir 1.1.1)
- **Räknefelet:** bortakassan räknades in i farten (S.takt), så varje kassa blev större än den förra och mynten exploderade. Kassan räknas nu i mynt och mål, men inte i farten. Farten har ett tak efter nivån (rimligTakt).
- **Kassan borta:** halva farten i 10 minuter, sedan långsamt i 8 timmar (24 med helikoptern). Den som köpte helikoptern eller Hela sjukhuset före 1.1.1 behåller sin gamla kassa (S.heliForr).
- **Gamla sparfiler:** inget tas bort. Nivån man redan är inne på behåller sitt gamla patientmål (S.gamlaMal), nästa nivå får det nya. Fjällsjukhuset har egna mynt, så även den med orimligt många mynt har mål kvar.
- **Patientmålen är större från nivå 5.** Pengar går att köpa, men patienter måste botas. Då kommer köparen fram högst dubbelt så fort.
- **Sällsynta patienter:** de sju sista som saknas i journalen sparas till dagar utan annat nytt. En som inte hann bli botad kommer tillbaka samma dag.
- **Rättad krasch:** att riva ett rum medan en botad patient gick ut stoppade spelet.
- Priser i App Store är orörda. Mätning: C:/GamesProjects/balansagenten (spel och adapter hospitaltycoonpixelclinic).
