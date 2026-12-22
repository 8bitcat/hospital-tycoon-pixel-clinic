# Grafiken i Hospital Tycoon: Pixel Clinic – kontraktet mellan grafik.js och spel.js

Stilen är Drömgården-stilen (`C:\Users\palss\.claude\rules\pixelstil.md`, `D:\GamesProjects\grafikstilar\dromgarden\README.md`).
Allt ritas i kod med `window.ARK` (`js/kit.js`). Sedan omritningen 22 dec 2026 ligger koden i `js/rita/`: `bas.js` (5-tonsramper
[glans, ljus, bas, skugga, djup] och formerna), `glyfer.js` (småbilder), `miljo.js`, `saker.js`, `figur.js` och `ui.js`. `grafik.js` samlar exporterna. 1 bildpunkt (bp) = 2×2 CSS-pixlar överallt. En ruta = 16 bp = 32 CSS-px.
Innehållet (id:n för rum, saker, sjukdomar och roller) står i `js/data.js`.

Sjukhuset ses **snett uppifrån i genomskärning** (som Drömgårdens gård): golv i rutnät, rum med en hög bakvägg
(fasaden syns), tunna sidoväggar och en låg främre vägg med en dörr. Varma trägolv i korridorerna, mintgröna
kakelväggar i rummen, läkare i gräddvita rockar med stetoskop, sjuksköterskor i mintgrönt, patienter med tydliga och
harmlösa sjukdomstecken (röd näsa, gips, prickar). Grönt vårdkors på fasaden (aldrig rött), krukväxter, en kaffeautomat i väntrummet.
Konceptets palett: `#2a1c1e` (kontur), `#5f8f7e` (mint/kakel mörk), `#fff1dc` (grädde), `#e0574a` (korsets röda), `#f2b84b` (guld).
**Inget blod, inga sprutor, inget läskigt** (4+).

## Modulen `js/grafik.js` (ES-modul, `import * as G from './grafik.js'`)

Alla funktioner som ger en bild returnerar en **cachad canvas i bildpunkter** (1:1). Spelet ritar den ×2.

| Funktion | Vad |
|---|---|
| `G.rit(g, c, x, y)` | ritar canvasen `c` ×2 med övre vänstra hörnet på CSS-px (x, y), avrundat till jämna px, utan utjämning |
| `G.ritFot(g, c, cx, by)` | samma, förankrad i underkant–mitt (cx = mitten, by = underkanten, CSS-px) |
| `G.ute(x, y)` | 16×16 gräsruta (x, y = rutans index, variant via `ARK.hash`) |
| `G.gata(typ, x, y)` | 16×16: `'gata'` (asfalt), `'trottoar'` (plattor), `'linje'` (asfalt med vit mittlinje), `'infart'` (gula pilar), `'matta'` (entrén), `'kant'`, `'zebra'`, `'zebrakant'` |
| `G.korridor(x, y, niva)` | 16×16 korridorgolv. Nivå 0–9 (data.js NIVAER) blir finare: slitna brädor → ljust trä → ljust linoleum med prickar → kakel → marmor |
| `G.ytterVagg(fb, fh, niva)` | ytterväggen runt golvet: canvas `(fb*16+8) × (fh*16+4+FASAD)`. Golvrutan (0,0) ligger på bp (4, FASAD), FASAD = 36. Bakväggens fasad 36 bp hög ovanför golvet (tegel eller puts enligt nivån, fönster, en skylt med grönt vårdkors i mitten), sidoväggar 4 bp. **Golvet ritas inte** (genomskinligt där). Nedersta väggen tas inte med här |
| `G.ytterFram(fb, niva, ex)` | den främre väggremsan `(fb*16+8) × 10` med entrén: glasdörrar en ruta breda vid ruta `ex` (öppning). Ritas efter figurerna, med överkanten vid golvets nederkant − 2 bp |
| `G.rumBak(typ, b, h, tema, niva)` | ett rum: canvas `(b*16) × (h*16+KRON)`, ritas KRON (4) bp ovanför rummets övre kant. Rummets eget golv (typ och tema), bakväggen i översta rutraden (väggfasad 16 bp hög med list, kakel/tapet efter typ och tema), sidoväggar 2 bp. Nedre kanten lämnas öppen (rumFram ritar den) |
| `G.rumFram(typ, b, tema)` | nedre väggremsan `(b*16) × 13` med dörrkarm och en öppning (dörr) vid ruta `floor(b/2)`. Ritas efter figurerna, överkant vid rummets nederkant − FRAMUPP (6) bp |
| `G.rumSkylt(typ)` | liten skylt 16×14 med rumstypens bild, hänger mitt på bakväggen |
| `G.byggplats(b, h, fi)` | rum under byggnad: avspärrningsband, byggställning, en kon, lite damm (fi 0–3), `(b*16) × (h*16)` |
| `G.sak(id, tier, fi)` | en sak ur `SAKER`: canvas `(b*16) × (h*16+16)`, nederkanten = rutornas nederkant (högst 16 bp över rutorna). tier 0–2 = enkel/bättre/lyx (synligt finare). fi 0–3 för det som rör sig (fiskar, tv, monitor, centrifug, ballonger, lampa). Markskugga under |
| `G.sakIkon(id)` | 20×20 platta med ett utsnitt av den riktiga saken i samma pixelstorlek |
| `G.figur(g, o, x, y)` | ritar en person med fötterna på CSS-px (x, y). `o = { roll, look, anim, dir, fi, symptom, frisk, bebis }` – se nedan |
| `G.portratt(roll, look)` | 20×20 porträtt (huvud och axlar) till personalmenyn |
| `G.LOOKS` | `{ patient, barn, lakare, skoterska, reception, vaktmastare }` = antal utseenden per roll |
| `G.ikon(namn)` | 16×16 ikon, se listan nedan |
| `G.bubbla(namn)` | pratbubbla 18×18 (gräddvit, 1 bp kant, spets nertill) med en liten bild 10×10: `'sjuk_<symptom>'`, `'rum_<typ>'`, `'hjarta'`, `'arg'`, `'zzz'`, `'utrop'`, `'mynt'`, `'kaffe'`, `'wc'`, `'bebis'` |
| `G.journal(w, h)` | HUD:en överst, w×h bp: en journaltavla (skrivplatta i trä med metallklämma upptill mitt, papper med svaga linjer) |
| `G.panel(w, h, typ)` | ruta/meny: `'papper'` (ark med kakelrubrik, 26 bp hög, ljus text), `'blad'` (utan rubrik), `'mint'` (mintgrönt kort), `'mork'` (mörk liten tooltip) |
| `G.bricka(w, h)` | brickan nederst där de runda knapparna ligger (mintgrönt kakel med trälist upptill) |
| `G.rundKnapp(d, farg, nere)` | rund knapp, diameter d bp, med «läpp» (mörkare underkant) som försvinner när `nere`. farg: `'rod' 'mint' 'gul' 'bla' 'gra' 'vit'` |
| `G.knapp(w, h, farg, nere)` | rundad rektangulär knapp med läpp, samma färger |
| `G.flik(w, h, aktiv)` | flik till menyernas flikrad |
| `G.prick()` | 7×7 röd prick (något väntar) |
| `G.matare(g, x, y, w, h, andel, farg)` | ritar en mätare direkt på CSS-px (w, h i CSS-px, jämna), farg `'rod' 'gron' 'gul' 'bla'` |
| `G.ekg(g, x, y, w, h, t)` | en liten EKG-linje som rör sig (t = sekunder), ritas direkt på CSS-px |
| `G.konfetti(i)` | 3×3 konfettibit (6 färger) |
| `G.smaMynt(fi)` | 7×7 snurrande mynt (fi 0–3) |
| `G.hjartaLiten()` | 7×7 hjärta |
| `G.flack(v)` | 14×10 en fläck på golvet som vaktmästaren torkar (v 0–2: utspilld saft, ett pappersnäsduksberg, lera från stövlar) |
| `G.hand(fi)` | 16×16 handen som pekar i guiden (fi 0–1, trycker) |
| `G.ledig(ok)` | 16×16 markering av en ruta vid placering (grön om ok, röd annars), halvgenomskinlig |
| `G.ram(b, h, ok)` | streckad ram runt ett rum/en sak som placeras, b×h rutor, grön/röd |
| `G.puff(fi)` | 24×16 dammoln när något blir klart (fi 0–3) |
| `G.trad(v)` (0–3), `G.buske(v)`, `G.hack(v, slut)`, `G.lykta()`, `G.bank()`, `G.blomrabatt(v)`, `G.kruka()` | utemiljön, ritas med `ritFot` |
| `G.ambulans(fi, blink)` | ambulansen (vit, rött kors, blått ljus som blinkar när `blink`), 28×40, kör uppifrån-framifrån |
| `G.helikopter(fi)`, `G.helipad()` | ambulanshelikoptern (rotor snurrar, fi 0–3) 48×36 och platta 48×46 (köpet) |
| `G.appikon()` | 64×64 bp, appikonen (förstoras ×16 till 1024×1024 RGB utan alfa) |
| `G.splash()` | 96×96 bp, startbilden (förstoras ×28 till 2688 och läggs mitt på 2732×2732) |

### Figurerna `G.figur(g, o, x, y)`
- `roll`: `'patient'` (vuxen), `'barn'` (mindre, egen kropp eller FIGUR utan hatt men tydligt kortare), `'lakare'` (gräddvit
  rock, stetoskop), `'skoterska'` (mintgröna kläder), `'reception'` (kofta, headset), `'vaktmastare'` (blå overall, keps).
- `look`: utseende 0…LOOKS[roll]−1 (hår, hud, kläder). Personalen har samma kläder men olika hår och hud.
- `anim`: `'idle' 'walk' 'sit' 'lie' 'work' 'happy' 'sleep'`. `sit` = sitter på en stol (fötterna på samma y),
  `lie` = ligger på en brits/säng (ritas liggande, huvudet åt vänster), `work` = personalen arbetar (skriver, undersöker),
  `happy` = hoppar och vinkar (frisk), `sleep` = slumrar stående (receptionisten i början av guiden).
- `dir`: 0 ner, 1 upp, 2 vänster, 3 höger. `fi`: bildrutenummer (heltal, ökar 8 gånger/s).
- `symptom`: tecknet ovanpå figuren (data.js `SJUK[*].symptom`): `snuva` (röd lysande näsa), `hosta` (liten hostsky),
  `hicka` (små «hick»-ringar), `prickar` (färgade prickar), `mage` (håller sig om magen, gröna bubblor), `ben` (gips
  på benet + krycka), `fot` (bandage på foten, haltar), `tand` (svullen kind med bandage runt huvudet), `trott`
  (påsar under ögonen, zzz), `feber` (röd panna, nalle i famnen), `kastrull` (en kastrull på huvudet), `glod` (magen
  lyser gult), `ogon` (snurriga ögon), `surr` (ett litet bi surrar runt huvudet), `vantar` (gravid mage), `bula` (en stor
  bula med plåster), `regnbage` (regnbågsprickar), `frost` (blå näsa med istapp), `blatunga` (blå tunga ute),
  `glitter` (gnistrande fräknar), `ballong` (rund mage, svävar 1–2 bp). `frisk: true` = inga tecken kvar och ett glatt ansikte.
- `bebis: true`: patienten bär en liten bebis i famnen (BB).

### Ikonerna `G.ikon(namn)` (16×16, alltid sel-out)
`mynt hjarta diamant stjarna bygg personal butik mer gava uppdrag bok kompisar installningar ljud musik notis sprak fler dela
stang ok las pil klocka ambulans helikopter stetoskop turbo plus flytta salja uppgradera utbygg tema kassa sasong betyg
integritet support aterstall guide kalender` + `rum_<typ>` för varje rum i RUM + `roll_<roll>` för varje roll i ROLLER +
`sjuk_<symptom>` för varje symptom ovan + `kop_<nyckel>` för varje köp i KOP.

## Granskningsarket
`spel/ark.html` visar allt ovan i 2×-skala (golv, väggar, rum i alla storlekar och teman, alla saker i tre nivåer, alla
figurer i alla animationer och symptom, ikoner, UI-delar, utemiljö, appikon). `node tools/ark.cjs` tar en bild av arket
till `spel/bilder/ark.png` för jämförelse sida vid sida med Drömgårdens bilder.
