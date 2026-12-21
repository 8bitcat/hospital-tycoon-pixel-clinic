# Hospital Tycoon: Pixel Clinic

*Tycoon (sjukhus och vårdcentral)* · koncept k-202612211632-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 17:23:05

**Carls kommentar vid släppet:** Samma upplägg som Drömgården (Drömgården-stilen enligt pixelstil.md, kopiera kit.js). Sjukhuset: spelaren bygger olika sorters rum (mottagning, väntrum, röntgen, operation, apotek, labb, barnavdelning m.fl.) och ställer ut saker i dem. Patienter köar och går mellan rummen. TIO progressionsnivåer att avancera genom, där rummen blir större och bättre (större väntrum, fler sängar, ny utrustning) och nya rumstyper låses upp.

**Namnet är redan reserverat i App Store Connect:** Hospital Tycoon: Pixel Clinic, Apple ID 6850293039, bundle-id io.eightbitcat.hospitaltycoonpixelclinic. Använd det, skapa ingen ny app.

> Börja med en liten mottagning i ett hörnhus, ställ ut varje rum själv och bygg upp den till ett sjukhus i stan.

Du tar över en nedgången mottagning i den lilla kuststaden Ljungby Hamn, med en disk, två stolar och en trött sjuksköterska. Du ställer själv ut receptionen, väntrummet och undersökningsrummen och anställer läkare, sjuksköterskor och vaktmästare. Patienter med förkylning, brutna ben och prickiga utslag kommer in, och snart växer huset med röntgen, operationssal och ambulansgarage.

## Namn och sökord
Undertitel: **Idle Doctor & Nurse Sim**. «Hospital Tycoon: Pixel Clinic» innehåller sökordet «hospital»: de tio första träffarna i App Store har 307 k betyg tillsammans, och 0 av dem har över 100 000. Det ger 55 poäng, mot 55 för «Doctor Tycoon: Cozy Hospital».

Sökord: hospital tycoon, hospital, doctor, idle hospital, clinic, nurse, tycoon

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 5, bygga 5 = **19** – Ett sjukhus i genomskärning, med många små figurer som går mellan rummen, passar pixelgrafik i Drömgården-stilen perfekt, och ingen av de tio största spelen för «hospital» är i pixel.
- vektor/platt: genre 4, målgrupp 4, sticker ut 2, bygga 4 = **14** – Platt tecknad grafik är ren och lätt att läsa i rutnätet av rum, men den liknar Happy Hospital, Happy Clinic och My Town för mycket för att märkas i topplistan.
- low poly: genre 4, målgrupp 3, sticker ut 3, bygga 2 = **12** – Low poly ger rummen djup snett uppifrån, men varje maskin, rum och sjukdom kräver en egen modell, och det gör bygget långsamt för ett tycoonspel med mycket innehåll.

## Så spelas det
- Öppna mottagningen: patienter kliver in och ställer sig i kö vid receptionen
- Dra receptionisten till disken, och patienten får en nummerlapp och sätter sig
- Läkaren ställer en diagnos i undersökningsrummet och patienten går vidare till apoteket eller ett behandlingsrum
- Frisk patient betalar och lämnar ett hjärta (nöjdhet) och mynt
- Köp en ny brits, ett nytt rum eller en ny anställd i Bygg-menyn och placera på rutnätet
- Klara dagens mål (bota 20 patienter) och lås upp nästa rum, till exempel röntgen
- Stäng för dagen, samla in pengarna medan du är borta och kom tillbaka till en full kassa

## Kärnloop
- Patienter kommer in och köar
- Personal diagnostiserar och behandlar i rummen
- Patienterna betalar mynt och hjärtan
- Bygg ut rum, maskiner och personal
- Nya sjukdomar och rum låses upp

## Huvudskärmen (skiss)
```
 Nv4  ♥98%   $1240   ◆12
+----------------------------+
|[RECEP]  [VANTRUM ::::]     |
|  R>@      o o o o          |
|[UNDERS 1] [UNDERS 2] [+]   |
|   L  o      L  o    bygg   |
|[APOTEK]   [ROTGEN laast]   |
|   S  o       2500 $        |
|[WC]  [CAFE]  [ PERSONAL ]  |
+----------------------------+
 Mal: Bota 20 patienter 14/20
 [Bygg][Personal][Butik][Mer]
```

## Progression
Fem våningar som låses upp i tur och ordning: mottagning, vårdcentral, akuten, specialistklinik och sjukhus. Varje våning har nya rum (röntgen, gips, tandvård, operation, barnavdelning, ambulans) och nya sjukdomar. En stjärnmätare högst upp visar hur nära nästa våning man är, och det låsta rummet syns gråtonat på rutnätet med sitt pris.

## Skäl att komma tillbaka
- Kassan fylls medan du är borta, upp till 8 timmar
- Dagens tre uppdrag och en patient med en sällsynt sjukdom per dag, som kan bli en samlarbild
- Veckans säsong (influensavecka, skidolyckor, pollen) med ett eget rum att låsa upp

## Notiser
- Lokal: «Väntrummet är fullt, dr Ingrid behöver dig!»
- Lokal: «Kassan är full, 2 400 mynt väntar»
- Server: «Din kompis Maja öppnade just en operationssal»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första 30 sekunderna kliver en nysande patient in, spelaren trycker på receptionen, sedan på läkaren, och patienten går frisk ut med ett hjärta och en hög mynt som studsar. Direkt pekar guiden på en ny stol för väntrummet som spelaren har råd med, och den andra patienten kommer redan.

**Loopen** (kärnloopen och varför man spelar en runda till): Patienter köar, personalen behandlar, mynten trillar in och nästa maskin eller rum är alltid nästan betalt. Stjärnmätaren mot nästa våning fylls synligt för varje frisk patient, och det låsta röntgenrummet står där med sitt pris.

**Återkomsten** (varför man kommer tillbaka i morgon): Kassan fylls medan man är borta, och en ny sällsynt patient väntar varje dag. Veckans säsong ger ett eget rum, och samlarboken med alla sjukdomar som botats syns med tomma platser.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen från 1.0: Startpaketet 19 kr, Guldstetoskop 49 kr, Ambulanshelikopter 59 kr, Diamanthög 99 kr och Hela sjukhuset 249 kr. Inga annonser och ingen spårning.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Startpaketet visas precis när röntgen just öppnats och kön växer. Helikoptern erbjuds när spelaren kommer tillbaka till en full kassa och ser att intäkter gått förlorade. Guldstetoskopet visas bredvid dagens intäkt.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fart, längre kassa och kosmetik, men varje rum, sjukdom och våning går att låsa upp med mynt. Det finns ingen tävling mot andra där köp ger övertag, så ingen blir slagen av någon som betalat.

## Så får vi folk att betala
Gratis att spela med mynt och diamanter. Köpen ger fart, fler platser för personal och kosmetik till rummen. Spelaren betalar för att slippa vänta på nästa våning eller för att få ett snyggare sjukhus, aldrig för att kunna bota patienter.

- Startpaketet (19 kr): 800 diamanter, en extra sjuksköterska och ett blått väntrumstema – erbjuds: En gång efter att röntgen låsts upp, från tredje speltillfället, i 72 timmar
- Guldstetoskop (49 kr): Dubbla intäkter från alla patienter för alltid – erbjuds: I butiken och när dagens intäkt visas
- Ambulanshelikopter (59 kr): Kassan fylls i 24 timmar i stället för 8, och en helikopterplatta på taket – erbjuds: När spelaren kommer tillbaka till en full kassa
- Diamanthög (99 kr): 6 000 diamanter, märkt «Bäst värde» – erbjuds: I butiken
- Hela sjukhuset (249 kr): Guldstetoskop, helikopter, alla rumsteman och 10 000 diamanter – erbjuds: Längst ner i butiken som jämförelse

Första erbjudandet: Startpaketet visas efter att röntgen låsts upp, från tredje speltillfället. Inga annonser och ingen spårning. Alla rum, sjukdomar och våningar går att nå med mynt som man tjänar i spelet, och köpen gör det bara snabbare eller snyggare.

## Stil
Grafikstil: **pixel** – Pixel fick högst summa: den är snabbast att bygga med kit.js för ett spel med många små läkare, patienter och rum, och tycoonspelare känner igen pixelsjukhus från genrens klassiker. Topp 10 för «hospital» består av glättig tecknad 2D och 3D, så en varm pixelklinik syns direkt i listan utan att kännas fel för genren. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: sjukhuset i genomskärning sett snett uppifrån, rum som rutnät med varma trägolv och mintgröna kakelväggar. Läkare i vit-gräddiga rockar med stetoskop, sjuksköterskor i mintgröna kläder, patienter med tydliga sjukdomstecken (röd näsa, gips, prickar), ett rött kors på taket, krukväxter och en kaffeautomat i väntrummet.

Palett: #2a1c1e, #5f8f7e, #fff1dc, #e0574a, #f2b84b

## Ljud
Lugn, glad lo-fi-marimba från ACE-Step med en ny slinga per våning. Myntklirr, ett mjukt «pling» när en patient blir frisk, ett nys och ett ambulansljud i miniformat från Stable Audio. Korta glada repliker från Orpheus.

## Motor
Tycoonmotorn från Pixel Pizza (pizzeria) med placeringen på rutnät från Fitness Tycoon och kit.js från Drömgården

## Konkurrensen i App Store (App Store-data)
- Beauty Care! (RUBY OYUN VE YAZILIM DANISMANLIK SANAYI TICARET ANONIM SIRKETI): 341117 betyg, 4.4★, Free
- Foot Clinic - ASMR Feet Care (Cocoplay Limited): 106789 betyg, 4.4★, Free
- Operate Now: Hospital (Key Games Network B.V.): 93416 betyg, 4.5★, Free
- Happy Hospital®: ASMR Game (DragonPlus Game Limited): 82742 betyg, 4.6★, Free
- Master Doctor 3D:Hospital Hero (Phantom EFX, Inc.): 47087 betyg, 4.6★, Free

## Risker
- Sjukhustemat är populärt och konkurrensen från storspelen är hård, så namnet och ikonen måste sticka ut
- Sjukdomarna måste vara harmlösa och roliga (inget blod) för åldersgränsen 4+
- Placera fritt i flera rum kräver bra stigar för patienterna

## Varför
Det är ett av de mest sökta tycoon-temana. Det är det upplägg Carl beskrev för Fitness Tycoon (börja smått, ställ ut allt själv, anställ personal, väx), och motorn och stilen finns redan.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
