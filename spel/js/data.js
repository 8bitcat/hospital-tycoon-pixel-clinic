// Hospital Tycoon: Pixel Clinic – spelets innehåll: nivåerna, rummen, sakerna, sjukdomarna, personalen och köpen.
// All text är par [engelska, svenska] och översätts med L() (i18n.js). Grafiken för varje id ritas i grafik.js.
// Ändra siffror här, inte i spel.js.

export const RUTA = 32;          // en ruta = 16 bildpunkter = 32 CSS-pixlar (1 bildpunkt = 2×2)

// ---------- de tio nivåerna ----------
// golv = sjukhusgolvets storlek i rutor (växer nedåt och åt höger, så att rummen står kvar), steg = största
// rumsstorleken (index i RUM[..].storlek), tier = bästa utrustningen, personal = hur många som får anställas,
// mal = tre mål som ska klaras för att gå vidare. Typerna: bota (antal patienter totalt på nivån), rum (ett rum av typen
// finns), nojd (hjärtan i procent), saker (antal saker utställda), sjuk (en viss sjukdom botad på nivån), mynt (intjänat
// på nivån), personal (antal anställda), akut (akutfall klarade).
// forr = patientmålet före 1.1.1: den nivå en spelare redan var inne på behåller det (S.gamlaMal i spel.js).
export const NIVAER = [
  { namn: ['Corner Clinic', 'Hörnmottagningen'], golv: [8, 9], steg: 1, tier: 0, personal: 4, nya: ['reception', 'vantrum', 'unders', 'apotek'],
    mal: [{ typ: 'bota', n: 12 }, { typ: 'rum', rum: 'apotek' }, { typ: 'saker', n: 8 }] },
  { namn: ['Health Centre', 'Vårdcentralen'], golv: [9, 11], steg: 1, tier: 0, personal: 6, nya: ['wc', 'labb'],
    mal: [{ typ: 'bota', n: 30 }, { typ: 'sjuk', sjuk: 'prickar' }, { typ: 'nojd', n: 70 }] },
  { namn: ['Walk-in Clinic', 'Kvartersakuten'], golv: [10, 13], steg: 2, tier: 1, personal: 8, nya: ['rontgen', 'gips'],
    mal: [{ typ: 'bota', n: 50 }, { typ: 'sjuk', sjuk: 'benbrott' }, { typ: 'saker', n: 22 }] },
  { namn: ['Harbour Clinic', 'Hamnkliniken'], golv: [11, 15], steg: 2, tier: 1, personal: 10, nya: ['tand', 'cafe'],
    mal: [{ typ: 'bota', n: 80 }, { typ: 'sjuk', sjuk: 'tandvark' }, { typ: 'nojd', n: 75 }] },
  { namn: ['Family Hospital', 'Familjesjukhuset'], golv: [12, 17], steg: 2, tier: 1, personal: 12, nya: ['barn', 'vardsal'],
    mal: [{ typ: 'bota', n: 200, forr: 110 }, { typ: 'rum', rum: 'barn' }, { typ: 'mynt', n: 12000 }] },
  { namn: ['Emergency Hospital', 'Akutsjukhuset'], golv: [14, 19], steg: 3, tier: 2, personal: 14, nya: ['akut', 'ambulans'],
    mal: [{ typ: 'bota', n: 400, forr: 140 }, { typ: 'akut', n: 3 }, { typ: 'nojd', n: 80 }] },
  { namn: ['Specialist Hospital', 'Specialistkliniken'], golv: [14, 21], steg: 3, tier: 2, personal: 16, nya: ['operation', 'personalrum'],
    mal: [{ typ: 'bota', n: 260, forr: 180 }, { typ: 'sjuk', sjuk: 'glodlampa' }, { typ: 'personal', n: 14 }] },
  { namn: ['County Hospital', 'Länssjukhuset'], golv: [15, 23], steg: 3, tier: 2, personal: 19, nya: ['ogon'],
    mal: [{ typ: 'bota', n: 750, forr: 230 }, { typ: 'sjuk', sjuk: 'suddig' }, { typ: 'mynt', n: 180000 }] },
  { namn: ['Seaside Infirmary', 'Lasarettet'], golv: [16, 25], steg: 4, tier: 2, personal: 22, nya: ['skanner'],
    mal: [{ typ: 'bota', n: 850, forr: 280 }, { typ: 'sjuk', sjuk: 'surrhuvud' }, { typ: 'nojd', n: 85 }] },
  { namn: ['Ljungby Harbour Hospital', 'Ljungby Hamns sjukhus'], golv: [17, 27], steg: 4, tier: 2, personal: 26, nya: ['bb'],
    mal: [{ typ: 'bota', n: 1200, forr: 350 }, { typ: 'sjuk', sjuk: 'vantar' }, { typ: 'saker', n: 75 }] },
];
export const STADEN = ['Ljungby Harbour', 'Ljungby Hamn'];
// s7: sjukhus nummer två, i fjällen. Sex nivåer med egna mål. Alla rummen finns, men de öppnas i en annan ordning.
const FJALLET = [
  { namn: ['Ski Patrol Hut', 'Fjällstugan'], golv: [10, 12], steg: 2, tier: 1, personal: 8, nya: ['reception', 'vantrum', 'unders', 'apotek', 'wc', 'cafe'],
    mal: [{ typ: 'bota', n: 20 }, { typ: 'sjuk', sjuk: 'choklad' }, { typ: 'saker', n: 14 }] },
  { namn: ['Slope Clinic', 'Backkliniken'], golv: [11, 15], steg: 2, tier: 1, personal: 11, nya: ['rontgen', 'gips', 'labb'],
    mal: [{ typ: 'bota', n: 60 }, { typ: 'sjuk', sjuk: 'skidkna' }, { typ: 'nojd', n: 75 }] },
  { namn: ['Cable Car Clinic', 'Linbanekliniken'], golv: [13, 18], steg: 3, tier: 2, personal: 14, nya: ['tand', 'barn', 'vardsal'],
    mal: [{ typ: 'bota', n: 200, forr: 110 }, { typ: 'rum', rum: 'barn' }, { typ: 'mynt', n: 20000 }] },
  { namn: ['Mountain Rescue', 'Fjällräddningen'], golv: [14, 21], steg: 3, tier: 2, personal: 18, nya: ['akut', 'ambulans', 'personalrum'],
    mal: [{ typ: 'bota', n: 550, forr: 170 }, { typ: 'akut', n: 6 }, { typ: 'personal', n: 15 }] },
  { namn: ['Glacier Hospital', 'Glaciärsjukhuset'], golv: [16, 24], steg: 4, tier: 2, personal: 23, nya: ['operation', 'ogon'],
    mal: [{ typ: 'bota', n: 800, forr: 240 }, { typ: 'sjuk', sjuk: 'snoogon' }, { typ: 'nojd', n: 85 }] },
  { namn: ['Summit Hospital', 'Toppsjukhuset'], golv: [17, 27], steg: 4, tier: 2, personal: 26, nya: ['skanner', 'bb'],
    mal: [{ typ: 'bota', n: 600, forr: 320 }, { typ: 'sjuk', sjuk: 'vantar' }, { typ: 'saker', n: 75 }] },
];
export const ORTER = [{ namn: STADEN, nivaer: [...NIVAER], betalt: 1, mynt: 260 }, { namn: ['Snow Peak', 'Snötoppen'], nivaer: FJALLET, betalt: 2, mynt: 1500 }];
// NIVAER är alltid nivåerna i sjukhuset man är i. Sjukdomarna följer med: i fjällen kommer de när rummen de behöver har öppnat.
export function valjOrt(o){ NIVAER.splice(0, NIVAER.length, ...ORTER[o].nivaer);
  for(const d of Object.values(SJUK)){ d.bas ??= d.niva; d.niva = d.ort && d.ort !== o ? 99 : o ? Math.max(0, ...d.vag.map(rumNiva)) : d.bas; } }

// ---------- rummen ----------
// storlek: rumsstorlekarna i rutor [b, h] per steg (rad 0 är bakväggen, dörren mitt i nedersta raden).
// roll = personalen som rummet behöver (null = ingen). station = sakerna där en patient behandlas eller sitter.
// tid = sekunder per behandling (kortare med bättre utrustning och skickligare personal). pris = mynt, byggtid = sekunder.
export const RUM = {
  reception: { namn: ['Reception', 'Reception'], roll: 'reception', storlek: [[3, 3], [4, 3], [5, 3], [6, 4]], pris: 0, byggtid: 0, tid: 2.2, max: 1,
    saker: ['disk', 'nummer', 'vaxt', 'tavla'], station: ['disk'] },
  vantrum: { namn: ['Waiting Room', 'Väntrum'], roll: null, storlek: [[3, 3], [4, 4], [5, 4], [6, 5]], pris: 120, byggtid: 0, tid: 0, max: 3,
    saker: ['stol', 'soffa', 'vaxt', 'kaffe', 'tidningar', 'akvarium', 'tv', 'vatten', 'tavla'], station: ['stol', 'soffa'] },
  unders: { namn: ['Exam Room', 'Undersökningsrum'], roll: 'lakare', storlek: [[3, 3], [4, 3], [4, 4], [5, 4]], pris: 300, byggtid: 0, tid: 4.5, max: 6,
    saker: ['brits', 'skrivbord', 'skelett', 'vag', 'skap', 'vaxt', 'tavla'], station: ['brits'] },
  apotek: { namn: ['Pharmacy', 'Apotek'], roll: 'skoterska', storlek: [[3, 3], [4, 3], [5, 3], [5, 4]], pris: 250, byggtid: 0, tid: 3, max: 3,
    saker: ['apoteksdisk', 'hylla', 'kyl', 'vaxt'], station: ['apoteksdisk'] },
  wc: { namn: ['Restroom', 'Toalett'], roll: null, storlek: [[2, 3], [3, 3], [3, 3], [4, 3]], pris: 200, byggtid: 10, tid: 3, max: 4,
    saker: ['toalett', 'handfat', 'vaxt'], station: ['toalett'] },
  labb: { namn: ['Lab', 'Labb'], roll: 'skoterska', storlek: [[3, 3], [4, 3], [5, 4], [6, 4]], pris: 700, byggtid: 30, tid: 5, max: 3,
    saker: ['labbank', 'mikroskop', 'centrifug', 'skap', 'vaxt'], station: ['labbank'] },
  rontgen: { namn: ['X-ray', 'Röntgen'], roll: 'skoterska', storlek: [[4, 4], [4, 4], [5, 4], [5, 5]], pris: 2500, byggtid: 60, tid: 5.5, max: 2,
    saker: ['rontgen', 'ljuslada', 'skarm', 'vaxt'], station: ['rontgen'] },
  gips: { namn: ['Cast Room', 'Gipsrum'], roll: 'skoterska', storlek: [[3, 3], [4, 3], [5, 4], [5, 4]], pris: 1800, byggtid: 180, tid: 6, max: 3,
    saker: ['gipsbank', 'kryckor', 'rullstol', 'vaxt'], station: ['gipsbank'] },
  tand: { namn: ['Dentist', 'Tandvård'], roll: 'lakare', storlek: [[3, 3], [4, 3], [4, 4], [5, 4]], pris: 5000, byggtid: 300, tid: 6, max: 3,
    saker: ['tandstol', 'tandskap', 'tandborste', 'vaxt'], station: ['tandstol'] },
  cafe: { namn: ['Café', 'Kafé'], roll: null, storlek: [[3, 3], [4, 3], [5, 4], [6, 4]], pris: 3500, byggtid: 240, tid: 4, max: 2,
    saker: ['kaffebar', 'cafebord', 'kakor', 'vaxt'], station: ['cafebord'] },
  barn: { namn: ['Children\'s Ward', 'Barnavdelning'], roll: 'skoterska', storlek: [[4, 3], [5, 4], [6, 4], [6, 5]], pris: 9000, byggtid: 600, tid: 7, max: 2,
    saker: ['barnsang', 'leksaker', 'gunghast', 'ballonger', 'vaxt'], station: ['barnsang'] },
  vardsal: { namn: ['Ward', 'Vårdsal'], roll: 'skoterska', storlek: [[4, 3], [5, 4], [6, 4], [7, 5]], pris: 12000, byggtid: 900, tid: 10, max: 3,
    saker: ['sang', 'nattduksbord', 'blommor', 'vaxt'], station: ['sang'] },
  akut: { namn: ['Emergency Room', 'Akutrum'], roll: 'lakare', storlek: [[4, 3], [4, 4], [5, 4], [6, 4]], pris: 14000, byggtid: 1800, tid: 6, max: 2,
    saker: ['bar', 'monitor', 'droppstall', 'vaxt'], station: ['bar'] },
  ambulans: { namn: ['Ambulance Bay', 'Ambulanshall'], roll: null, storlek: [[4, 4], [4, 4], [4, 4], [4, 4]], pris: 9000, byggtid: 1200, tid: 0, max: 1,
    saker: [], station: [], kant: true },
  operation: { namn: ['Operating Room', 'Operationssal'], roll: 'lakare', storlek: [[4, 4], [5, 4], [5, 5], [6, 5]], pris: 24000, byggtid: 5400, tid: 9, max: 2,
    saker: ['opbord', 'oplampa', 'monitor', 'droppstall', 'vaxt'], station: ['opbord'] },
  personalrum: { namn: ['Staff Room', 'Personalrum'], roll: null, storlek: [[3, 3], [4, 3], [5, 4], [5, 4]], pris: 16000, byggtid: 2700, tid: 0, max: 1,
    saker: ['soffa', 'kaffe', 'kyl', 'vaxt', 'tavla'], station: [] },
  ogon: { namn: ['Eye Clinic', 'Ögonmottagning'], roll: 'lakare', storlek: [[3, 3], [4, 3], [4, 4], [5, 4]], pris: 70000, byggtid: 7200, tid: 6, max: 2,
    saker: ['synstol', 'syntavla', 'glasogonhylla', 'vaxt'], station: ['synstol'] },
  skanner: { namn: ['Scanner Room', 'Skannerrum'], roll: 'skoterska', storlek: [[5, 4], [5, 4], [5, 5], [6, 5]], pris: 140000, byggtid: 14400, tid: 8, max: 1,
    saker: ['skanner', 'skarm', 'vaxt'], station: ['skanner'] },
  bb: { namn: ['Maternity Ward', 'BB'], roll: 'skoterska', storlek: [[4, 3], [5, 4], [6, 4], [6, 5]], pris: 260000, byggtid: 21600, tid: 12, max: 2,
    saker: ['bbsang', 'vagga', 'blommor', 'vaxt'], station: ['bbsang'] },
};
export const RUMORDNING = ['reception', 'vantrum', 'unders', 'apotek', 'wc', 'labb', 'rontgen', 'gips', 'tand', 'cafe', 'barn', 'vardsal', 'akut', 'ambulans', 'operation', 'personalrum', 'ogon', 'skanner', 'bb'];
export const rumNiva = (typ) => NIVAER.findIndex((n) => n.nya.includes(typ));   // nivån (0–9) där rummet låses upp
// Rummets utbyggnad till nästa storlek kostar så här mycket av rummets pris (minst 150 mynt).
export const utbyggPris = (typ, steg) => Math.max(150, Math.round(RUM[typ].pris * (0.6 + steg * 0.5)));

// ---------- sakerna som ställs ut i rummen ----------
// b×h rutor. komfort höjer nöjdheten i rummet, fart kortar behandlingen (stationer), platser = hur många som sitter.
// tier: 0 vanlig, 1 bättre (nivå 3), 2 bäst (nivå 6) – samma sak ritas finare och ger mer.
export const SAKER = {
  disk: { namn: ['Front Desk', 'Disk'], b: 2, h: 1, pris: 60, station: true },
  nummer: { namn: ['Ticket Machine', 'Nummerlappsautomat'], b: 1, h: 1, pris: 90, fart: 0.15 },
  vaxt: { namn: ['Potted Plant', 'Krukväxt'], b: 1, h: 1, pris: 25, komfort: 4 },
  tavla: { namn: ['Painting', 'Tavla'], b: 1, h: 1, pris: 40, komfort: 3 },
  stol: { namn: ['Waiting Chair', 'Väntrumsstol'], b: 1, h: 1, pris: 30, platser: 1, station: true },
  soffa: { namn: ['Sofa', 'Soffa'], b: 2, h: 1, pris: 110, platser: 2, station: true, komfort: 2 },
  kaffe: { namn: ['Coffee Machine', 'Kaffeautomat'], b: 1, h: 1, pris: 150, komfort: 8 },
  tidningar: { namn: ['Magazine Rack', 'Tidningsställ'], b: 1, h: 1, pris: 55, komfort: 4 },
  akvarium: { namn: ['Aquarium', 'Akvarium'], b: 2, h: 1, pris: 400, komfort: 12 },
  tv: { namn: ['TV', 'Tv'], b: 1, h: 1, pris: 300, komfort: 10 },
  vatten: { namn: ['Water Cooler', 'Vattenautomat'], b: 1, h: 1, pris: 80, komfort: 5 },
  brits: { namn: ['Exam Couch', 'Brits'], b: 2, h: 1, pris: 120, station: true },
  skrivbord: { namn: ['Doctor\'s Desk', 'Läkarskrivbord'], b: 1, h: 1, pris: 80, fart: 0.12 },
  skelett: { namn: ['Skeleton Model', 'Skelettmodell'], b: 1, h: 1, pris: 140, fart: 0.08, komfort: 2 },
  vag: { namn: ['Scale', 'Våg'], b: 1, h: 1, pris: 70, fart: 0.06 },
  skap: { namn: ['Cabinet', 'Skåp'], b: 1, h: 1, pris: 90, fart: 0.08 },
  apoteksdisk: { namn: ['Pharmacy Counter', 'Apoteksdisk'], b: 2, h: 1, pris: 140, station: true },
  hylla: { namn: ['Medicine Shelf', 'Medicinhylla'], b: 1, h: 1, pris: 100, fart: 0.12 },
  kyl: { namn: ['Fridge', 'Kylskåp'], b: 1, h: 1, pris: 160, fart: 0.1, komfort: 2 },
  toalett: { namn: ['Toilet', 'Toalett'], b: 1, h: 1, pris: 90, station: true },
  handfat: { namn: ['Sink', 'Handfat'], b: 1, h: 1, pris: 60, komfort: 4 },
  labbank: { namn: ['Lab Bench', 'Labbänk'], b: 2, h: 1, pris: 300, station: true },
  mikroskop: { namn: ['Microscope', 'Mikroskop'], b: 1, h: 1, pris: 260, fart: 0.15 },
  centrifug: { namn: ['Centrifuge', 'Centrifug'], b: 1, h: 1, pris: 340, fart: 0.15 },
  rontgen: { namn: ['X-ray Machine', 'Röntgenapparat'], b: 2, h: 2, pris: 1200, station: true },
  ljuslada: { namn: ['Light Box', 'Ljuslåda'], b: 1, h: 1, pris: 300, fart: 0.12 },
  skarm: { namn: ['Control Desk', 'Kontrollbord'], b: 1, h: 1, pris: 420, fart: 0.15 },
  gipsbank: { namn: ['Cast Bench', 'Gipsbänk'], b: 2, h: 1, pris: 700, station: true },
  kryckor: { namn: ['Crutch Rack', 'Kryckställ'], b: 1, h: 1, pris: 220, fart: 0.1 },
  rullstol: { namn: ['Wheelchair', 'Rullstol'], b: 1, h: 1, pris: 360, fart: 0.12, komfort: 3 },
  tandstol: { namn: ['Dental Chair', 'Tandläkarstol'], b: 2, h: 1, pris: 1800, station: true },
  tandskap: { namn: ['Dental Cabinet', 'Tandskåp'], b: 1, h: 1, pris: 600, fart: 0.12 },
  tandborste: { namn: ['Giant Toothbrush', 'Jättetandborste'], b: 1, h: 1, pris: 500, komfort: 8 },
  kaffebar: { namn: ['Coffee Bar', 'Kaffebar'], b: 2, h: 1, pris: 1400, fart: 0.2, komfort: 6 },
  cafebord: { namn: ['Café Table', 'Kafébord'], b: 1, h: 1, pris: 400, station: true, platser: 1, komfort: 3 },
  kakor: { namn: ['Cake Display', 'Kakmonter'], b: 1, h: 1, pris: 700, komfort: 8 },
  barnsang: { namn: ['Kids\' Bed', 'Barnsäng'], b: 2, h: 1, pris: 2200, station: true },
  leksaker: { namn: ['Toy Box', 'Leksakslåda'], b: 1, h: 1, pris: 800, komfort: 10 },
  gunghast: { namn: ['Rocking Horse', 'Gunghäst'], b: 1, h: 1, pris: 1000, komfort: 12 },
  ballonger: { namn: ['Balloons', 'Ballonger'], b: 1, h: 1, pris: 500, komfort: 8 },
  sang: { namn: ['Hospital Bed', 'Sjukhussäng'], b: 2, h: 1, pris: 2600, station: true },
  nattduksbord: { namn: ['Bedside Table', 'Nattduksbord'], b: 1, h: 1, pris: 700, fart: 0.1, komfort: 4 },
  blommor: { namn: ['Flower Vase', 'Blomvas'], b: 1, h: 1, pris: 600, komfort: 9 },
  bar: { namn: ['Stretcher Bed', 'Akutbår'], b: 2, h: 1, pris: 5000, station: true },
  monitor: { namn: ['Heart Monitor', 'Hjärtmonitor'], b: 1, h: 1, pris: 3000, fart: 0.15 },
  droppstall: { namn: ['IV Stand', 'Droppställning'], b: 1, h: 1, pris: 1800, fart: 0.12 },
  opbord: { namn: ['Operating Table', 'Operationsbord'], b: 2, h: 1, pris: 12000, station: true },
  oplampa: { namn: ['Surgical Light', 'Operationslampa'], b: 1, h: 1, pris: 6000, fart: 0.15 },
  synstol: { namn: ['Eye Exam Chair', 'Synundersökningsstol'], b: 2, h: 1, pris: 20000, station: true },
  syntavla: { namn: ['Eye Chart', 'Syntavla'], b: 1, h: 1, pris: 8000, fart: 0.15 },
  glasogonhylla: { namn: ['Glasses Stand', 'Glasögonställ'], b: 1, h: 1, pris: 9000, komfort: 10 },
  skanner: { namn: ['Body Scanner', 'Kroppsskanner'], b: 3, h: 2, pris: 60000, station: true },
  bbsang: { namn: ['Maternity Bed', 'BB-säng'], b: 2, h: 1, pris: 70000, station: true },
  vagga: { namn: ['Cradle', 'Vagga'], b: 1, h: 1, pris: 30000, komfort: 12 },
  // prydnaderna från journalboken (s2): gratis, en per full rad, går bara att ställa i väntrummet
  pryd_pokal: { namn: ['Golden Trophy', 'Guldpokal'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
  pryd_glob: { namn: ['Snow Globe', 'Snöglob'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
  pryd_fyr: { namn: ['Little Lighthouse', 'Liten fyr'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
  pryd_skepp: { namn: ['Model Ship', 'Modellskepp'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
  pryd_anka: { namn: ['Golden Duck', 'Guldanka'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
  pryd_jordglob: { namn: ['World Globe', 'Jordglob'], b: 1, h: 1, pris: 0, komfort: 14, pryd: true },
};
export const PRYDNADER = Object.keys(SAKER).filter((k) => SAKER[k].pryd);
export const TIERNAMN = [['Basic', 'Enkel'], ['Better', 'Bättre'], ['Deluxe', 'Lyx']];
export const tierPris = (id, t) => Math.round(SAKER[id].pris * [1, 4, 12][t]);
export const tierFart = (t) => [1, 1.35, 1.75][t];          // stationer: behandlingen går så mycket fortare
export const tierKomfort = (t) => [1, 1.6, 2.4][t];

// ---------- rumsteman (utseende, diamanter eller köp) ----------
export const TEMAN = {
  standard: { namn: ['Classic', 'Klassiskt'], dia: 0 },
  bla: { namn: ['Ocean Blue', 'Havsblått'], dia: 250 },
  sol: { namn: ['Sunshine', 'Solsken'], dia: 300 },
  skog: { namn: ['Forest', 'Skogsgrönt'], dia: 350 },
  godis: { namn: ['Candy', 'Godis'], dia: 400 },
};

// ---------- sjukdomarna (alla harmlösa och lite tokiga, inget blod, åldersgräns 4+) ----------
// vag = rummen patienten går till efter undersökningen. betalt = mynt. niva = första nivån (0–9) den kan komma.
// symptom = hur patienten ser ut (grafik.js ritar det ovanpå figuren). sallsynt = samlarbokens dagspatient.
export const SJUK = {
  forkyld: { namn: ['Common Cold', 'Förkylning'], text: ['Rest and a cup of tea. The doctor fixes it right away.', 'Vila och en kopp te. Läkaren fixar det direkt.'], vag: [], betalt: 10, niva: 0, symptom: 'hosta' },
  snuva: { namn: ['Sniffles', 'Snuva'], text: ['A bright red nose and lots of sneezing.', 'Knallröd näsa och mycket nysningar.'], vag: ['apotek'], betalt: 14, niva: 0, symptom: 'snuva' },
  hosta: { namn: ['Tickly Cough', 'Kittelhosta'], text: ['A cough that tickles all the way down.', 'En hosta som kittlar hela vägen ner.'], vag: ['apotek'], betalt: 16, niva: 0, symptom: 'hosta' },
  hicka: { namn: ['Hiccup Hops', 'Hickhopp'], text: ['Every hiccup makes you jump.', 'Varje hick får en att hoppa till.'], vag: ['apotek'], betalt: 18, niva: 0, symptom: 'hicka' },
  prickar: { namn: ['Polka Dot Pox', 'Prickfeber'], text: ['Round dots in every colour.', 'Runda prickar i alla färger.'], vag: ['labb', 'apotek'], betalt: 34, niva: 1, symptom: 'prickar' },
  bubbelmage: { namn: ['Bubble Tummy', 'Bubbelmage'], text: ['The tummy gurgles like a fizzy drink.', 'Magen bubblar som en läsk.'], vag: ['labb'], betalt: 30, niva: 1, symptom: 'mage' },
  benbrott: { namn: ['Broken Leg', 'Benbrott'], text: ['Tripped over a seagull. Needs a cast.', 'Snubblade på en trut. Behöver gips.'], vag: ['rontgen', 'gips'], betalt: 70, niva: 2, symptom: 'ben' },
  vrickad: { namn: ['Twisted Ankle', 'Vrickad fot'], text: ['Danced a little too much.', 'Dansade lite för mycket.'], vag: ['gips'], betalt: 48, niva: 2, symptom: 'fot' },
  tandvark: { namn: ['Toothache', 'Tandvärk'], text: ['Too much candy floss.', 'För mycket sockervadd.'], vag: ['tand'], betalt: 85, niva: 3, symptom: 'tand' },
  trott: { namn: ['Sleepy Sighs', 'Sömnsuckar'], text: ['Yawns so wide a bird could nest there.', 'Gäspar så stort att en fågel kan bo där.'], vag: ['cafe', 'apotek'], betalt: 60, niva: 3, symptom: 'trott' },
  feber: { namn: ['Tiny Fever', 'Småfeber'], text: ['A warm forehead and a teddy that needs a hug.', 'Varm panna och en nalle som behöver en kram.'], vag: ['barn'], betalt: 120, niva: 4, symptom: 'feber', barn: true },
  gaspsjuka: { namn: ['Snooze Fever', 'Slummerfeber'], text: ['Falls asleep standing up. Needs a real bed.', 'Somnar stående. Behöver en riktig säng.'], vag: ['vardsal'], betalt: 140, niva: 4, symptom: 'trott' },
  kastrull: { namn: ['Pot Head', 'Kastrullhuvud'], text: ['Wore a pot as a hat and it got stuck.', 'Hade kastrullen som hatt och den satt fast.'], vag: ['akut'], betalt: 220, niva: 5, symptom: 'kastrull', akut: true },
  glodlampa: { namn: ['Glowbulb Belly', 'Glödlampsmage'], text: ['Swallowed a tiny bulb. The tummy glows!', 'Svalde en liten glödlampa. Magen lyser!'], vag: ['rontgen', 'operation'], betalt: 420, niva: 6, symptom: 'glod' },
  hopp: { namn: ['Springy Knees', 'Fjäderknän'], text: ['Bounces with every step.', 'Studsar vid varje steg.'], vag: ['rontgen', 'gips', 'vardsal'], betalt: 380, niva: 6, symptom: 'fot' },
  suddig: { namn: ['Fuzzy Eyes', 'Suddsyn'], text: ['Everything looks like it is under water.', 'Allt ser ut att vara under vatten.'], vag: ['ogon'], betalt: 520, niva: 7, symptom: 'ogon' },
  surrhuvud: { namn: ['Buzzy Head', 'Surrhuvud'], text: ['A humming in the head, like a happy bee.', 'Det surrar i huvudet som ett glatt bi.'], vag: ['skanner', 'apotek'], betalt: 800, niva: 8, symptom: 'surr' },
  vantar: { namn: ['Baby on the Way', 'Väntar barn'], text: ['Leaves with a tiny new family member.', 'Går hem med en liten ny familjemedlem.'], vag: ['bb'], betalt: 1500, niva: 9, symptom: 'vantar' },
  // akutfall som kommer med ambulans (från nivå 6)
  rutschkana: { namn: ['Slide Bump', 'Rutschkanebula'], text: ['Came down the slide head first.', 'Åkte rutschkanan med huvudet före.'], vag: ['akut', 'rontgen'], betalt: 300, niva: 5, symptom: 'bula', akut: true },
  // samlarbokens sällsynta dagspatienter (en om dagen, ger diamanter första gången)
  regnbage: { namn: ['Rainbow Spots', 'Regnbågsprickar'], text: ['Spots in every colour of the rainbow.', 'Prickar i regnbågens alla färger.'], vag: ['labb', 'apotek'], betalt: 200, niva: 1, symptom: 'regnbage', sallsynt: true },
  ekonys: { namn: ['Echo Sneeze', 'Ekonysning'], text: ['Every sneeze comes back three times.', 'Varje nysning kommer tillbaka tre gånger.'], vag: ['apotek'], betalt: 150, niva: 0, symptom: 'snuva', sallsynt: true },
  frostnasa: { namn: ['Frosty Nose', 'Frostnäsa'], text: ['A nose as cold as an ice lolly.', 'En näsa kall som en isglass.'], vag: ['apotek'], betalt: 160, niva: 0, symptom: 'frost', sallsynt: true },
  blatunga: { namn: ['Blueberry Tongue', 'Blåbärstunga'], text: ['Ate seven blueberry pies in a row.', 'Åt sju blåbärspajer i rad.'], vag: ['labb'], betalt: 220, niva: 1, symptom: 'blatunga', sallsynt: true },
  sjungmage: { namn: ['Singing Tummy', 'Sjungande mage'], text: ['The tummy hums a little tune.', 'Magen nynnar på en liten visa.'], vag: ['rontgen', 'apotek'], betalt: 380, niva: 2, symptom: 'mage', sallsynt: true },
  glitter: { namn: ['Glitter Freckles', 'Glitterfräknar'], text: ['Freckles that sparkle in the sun.', 'Fräknar som gnistrar i solen.'], vag: ['labb', 'apotek'], betalt: 300, niva: 1, symptom: 'glitter', sallsynt: true },
  ballong: { namn: ['Balloon Belly', 'Ballongmage'], text: ['So light that they almost float away.', 'Så lätt att patienten nästan flyger iväg.'], vag: ['rontgen', 'apotek'], betalt: 500, niva: 2, symptom: 'ballong', sallsynt: true },
  bakfram: { namn: ['Backwards Feet', 'Bakochframfötter'], text: ['Walks backwards without meaning to.', 'Går baklänges utan att vilja.'], vag: ['gips'], betalt: 450, niva: 2, symptom: 'fot', sallsynt: true },
  pratfot: { namn: ['Chatty Toes', 'Pratiga tår'], text: ['The toes keep telling jokes.', 'Tårna drar skämt hela tiden.'], vag: ['gips', 'apotek'], betalt: 480, niva: 2, symptom: 'fot', sallsynt: true },
  stjarnogon: { namn: ['Starry Eyes', 'Stjärnögon'], text: ['Sees little stars everywhere.', 'Ser små stjärnor överallt.'], vag: ['ogon'], betalt: 900, niva: 7, symptom: 'ogon', sallsynt: true },
  fnissfeber: { namn: ['Giggle Fever', 'Fnissfeber'], text: ['Laughs at everything, even the wallpaper.', 'Skrattar åt allt, till och med tapeten.'], vag: ['cafe', 'apotek'], betalt: 420, niva: 3, symptom: 'hicka', sallsynt: true },
  // julen (15 dec – 6 jan)
  pepparkaka: { namn: ['Gingerbread Tummy', 'Pepparkaksmage'], text: ['Ate the whole gingerbread house, roof and all.', 'Åt hela pepparkakshuset, med tak och allt.'], vag: ['apotek'], betalt: 26, niva: 0, symptom: 'peppar', jul: true },
  tomteskagg: { namn: ['Santa Beard', 'Tomteskägg'], text: ['Woke up with a long white beard. Ho ho ho!', 'Vaknade med ett långt vitt skägg. Ho ho ho!'], vag: [], betalt: 20, niva: 0, symptom: 'tomte', jul: true },
  glittersnuva: { namn: ['Glitter Sniffles', 'Glittersnuva'], text: ['Every sneeze sprinkles glitter over the tree.', 'Varje nysning strör glitter över granen.'], vag: ['apotek'], betalt: 24, niva: 0, symptom: 'gsnuva', jul: true },
  // fjällen (s7)
  choklad: { namn: ['Cocoa Moustache', 'Chokladmustasch'], text: ['Drank hot chocolate straight from the pot.', 'Drack varm choklad direkt ur kastrullen.'], vag: ['apotek'], betalt: 18, niva: 0, symptom: 'mage', ort: 1 },
  skidkna: { namn: ['Ski Knees', 'Skidknän'], text: ['The knees think they are still on the slope.', 'Knäna tror att de är kvar i backen.'], vag: ['rontgen', 'gips'], betalt: 75, niva: 0, symptom: 'ben', ort: 1 },
  snoogon: { namn: ['Snow Eyes', 'Snöögon'], text: ['Counted snowflakes all day without goggles.', 'Räknade snöflingor hela dagen utan skidglasögon.'], vag: ['ogon'], betalt: 560, niva: 0, symptom: 'ogon', ort: 1 },
};
export const SJUKORDNING = Object.keys(SJUK);
// Journalen (s2): rader om tre. Alla tre botade tre gånger = en prydnad. Nya sjukdomar läggs alltid sist, så att raderna står kvar.
export const BOKRADER = Math.floor(SJUKORDNING.length / 3);
export const bokRad = (i) => SJUKORDNING.slice(i * 3, i * 3 + 3);

// ---------- personalen ----------
// Varje rum med roll behöver en anställd av rollen. Skicklighet 1–5 (träning kostar mynt) ger snabbare behandling.
export const ROLLER = {
  reception: { namn: ['Receptionist', 'Receptionist'], pris: 80 },
  lakare: { namn: ['Doctor', 'Läkare'], pris: 250 },
  skoterska: { namn: ['Nurse', 'Sjuksköterska'], pris: 160 },
  vaktmastare: { namn: ['Caretaker', 'Vaktmästare'], pris: 120 },
};
export const traningPris = (roll, skill) => Math.round(ROLLER[roll].pris * 2.5 * skill * skill);
// s5: tolv läkare med namn och specialitet. Ordningen är också utseendet i figur.js (UTS.lakare).
// rum + fart = det rummet går fortare i hela sjukhuset så länge läkaren har ett rum. lugn/mynt/glad gäller alla patienter.
export const LAKARE = {
  Ingrid: { rum: 'unders', fart: 0.15, text: ['Knows every ailment by heart.', 'Kan alla krämpor utantill.'] },
  Omar: { rum: 'rontgen', fart: 0.2, text: ['Sees right through people. Politely.', 'Ser rakt igenom folk. Artigt.'] },
  Lea: { lugn: 0.2, text: ['Hums a tune and everyone calms down.', 'Nynnar en visa så att alla blir lugna.'] },
  Hugo: { rum: 'gips', fart: 0.2, text: ['Draws a boat on every cast.', 'Ritar en båt på varje gips.'] },
  Aisha: { rum: 'labb', fart: 0.2, text: ['Has a favourite test tube.', 'Har ett favoritprovrör.'] },
  Karim: { rum: 'tand', fart: 0.25, text: ['Flosses twice before breakfast.', 'Använder tandtråd två gånger före frukost.'] },
  Selma: { rum: 'apotek', fart: 0.2, text: ['Can read any handwriting.', 'Kan läsa all handstil.'] },
  Theo: { mynt: 0.05, text: ['Never forgets to send the bill.', 'Glömmer aldrig att skicka räkningen.'] },
  Noor: { rum: 'barn', fart: 0.25, text: ['Has a puppet in each pocket.', 'Har en handdocka i varje ficka.'] },
  Arvid: { rum: 'akut', fart: 0.25, text: ['Drinks coffee while running.', 'Dricker kaffe medan han springer.'] },
  Vera: { rum: 'operation', fart: 0.25, text: ['Embroiders in her spare time.', 'Broderar på fritiden.'] },
  Milo: { glad: 12, text: ['Knows a thousand bad jokes.', 'Kan tusen dåliga skämt.'] },
};
export const LAKARNAMN = Object.keys(LAKARE);
export const skillFart = (s) => 1 + (s - 1) * 0.18;
export const NAMN = ['Ingrid', 'Sven', 'Maja', 'Omar', 'Lea', 'Nils', 'Aisha', 'Hugo', 'Freja', 'Karim', 'Elsa', 'Theo', 'Noor', 'Arvid', 'Selma', 'Milo', 'Vera', 'Jonas', 'Liv', 'Aron', 'Tilde', 'Emir', 'Saga', 'Oskar', 'Mira', 'Viggo', 'Ida', 'Ali', 'Stina', 'Leon'];

// ---------- veckans säsong (byts varje vecka, ISO-vecka % 4) ----------
export const SASONGER = [
  { id: 'influensa', namn: ['Flu Week', 'Influensavecka'], text: ['More sniffles and coughs. Pharmacy pays +25 %.', 'Fler snuvor och hostor. Apoteket betalar +25 %.'], fler: ['snuva', 'hosta'], rum: 'apotek' },
  { id: 'skidor', namn: ['Ski Week', 'Sportlov'], text: ['Skiing mishaps! Cast room pays +25 %.', 'Skidolyckor! Gipsrummet betalar +25 %.'], fler: ['benbrott', 'vrickad'], rum: 'gips' },
  { id: 'pollen', namn: ['Pollen Week', 'Pollenvecka'], text: ['Spots and sneezes everywhere. Lab pays +25 %.', 'Prickar och nysningar överallt. Labbet betalar +25 %.'], fler: ['prickar', 'snuva'], rum: 'labb' },
  { id: 'godis', namn: ['Candy Week', 'Godisvecka'], text: ['Too many sweets. Dentist pays +25 %.', 'För mycket godis. Tandvården betalar +25 %.'], fler: ['tandvark', 'bubbelmage'], rum: 'tand' },
];

export const JUL = { id: 'jul', namn: ['Christmas Weeks', 'Julveckorna'], text: ['Snow, lights and three funny Christmas illnesses. Pharmacy pays +25 %.', 'Snö, ljus och tre roliga julsjukdomar. Apoteket betalar +25 %.'], fler: ['pepparkaka', 'tomteskagg', 'glittersnuva'], rum: 'apotek' };
export const SMITT = { sek: 180, dia: 20, trost: 5, mal: (niva) => 14 + niva * 4 };   // stora smittdagen (s4)

// ---------- dagens gåva (sju kort) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { dia: 10 }, { mynt: 500 }, { dia: 25, sak: true }, { mynt: 1200 }, { dia: 60, mynt: 2000 },
];

// ---------- köpen i App Store (id io.eightbitcat.hospitaltycoonpixelclinic.<nyckel>) ----------
// Betalplanen i KONCEPT.md + kaffekassan ($0.99), så att prisstegen har ett köp på högst $0.99 (G3).
export const KOP = {
  helasjukhuset: { usd: '$24.99', kr: 249, once: true, namn: ['Whole Hospital', 'Hela sjukhuset'], text: ['Golden Stethoscope, Air Ambulance, all room themes and 10,000 diamonds.', 'Guldstetoskopet, ambulanshelikoptern, alla rumsteman och 10 000 diamanter.'], marke: ['Everything', 'Allt'] },
  guldstetoskop: { usd: '$4.99', kr: 49, once: true, namn: ['Golden Stethoscope', 'Guldstetoskop'], text: ['Double income from every patient, forever.', 'Dubbla intäkter från alla patienter för alltid.'], marke: ['Double coins', 'Dubbla mynt'] },
  helikopter: { usd: '$5.99', kr: 59, once: true, namn: ['Air Ambulance', 'Ambulanshelikopter'], text: ['The till fills for 24 hours instead of 8, and a helipad on the roof.', 'Kassan fylls i 24 timmar i stället för 8, och en helikopterplatta på taket.'] },
  startpaket: { usd: '$1.99', kr: 19, once: true, namn: ['Starter Pack', 'Startpaketet'], text: ['800 diamonds, an extra nurse and the Ocean Blue room theme.', '800 diamanter, en extra sjuksköterska och rumstemat Havsblått.'], marke: ['Starter', 'Start'] },
  diamanthog: { usd: '$9.99', kr: 99, namn: ['Diamond Pile', 'Diamanthög'], text: ['6,000 diamonds to finish rooms, turbo and themes. Can be bought again.', '6 000 diamanter till rum, turbo och teman. Går att köpa flera gånger.'], marke: ['Best value', 'Bäst värde'] },
  kaffekassa: { usd: '$0.99', kr: 10, namn: ['Coffee Fund', 'Kaffekassan'], text: ['2,000 coins and 40 diamonds. Can be bought again.', '2 000 mynt och 40 diamanter. Går att köpa flera gånger.'] },
};
export const KOPORDNING = ['startpaket', 'guldstetoskop', 'helikopter', 'helasjukhuset', 'diamanthog', 'kaffekassa'];

// ---------- diamanter i spelet ----------
export const TURBO = { dia: 20, min: 15 };             // dubbel fart i 15 minuter
export const MYNTPAKET = [{ dia: 20, mynt: 1000 }, { dia: 90, mynt: 6000 }, { dia: 300, mynt: 25000 }];
export const KASSA_TIM = 8, KASSA_TIM_HELI = 24;
// Kassan medan spelaren är borta, räknat i minuters spel: halva farten de första 10 minuterna, sedan långsamt tills den är full.
// Tre besök om dagen ger då ungefär dubbelt mot själva spelandet (balansrundan, mal.json: högst 2 gånger).
export const KASSA = { kort: 10, fart: 0.5, lang: 0.018, langHeli: 0.036 };
export const kassaMin = (min, heli) => KASSA.fart * Math.min(min, KASSA.kort) + Math.max(0, Math.min(min, (heli ? KASSA_TIM_HELI : KASSA_TIM) * 60) - KASSA.kort) * (heli ? KASSA.langHeli : KASSA.lang);
export const klarDia = (sek) => Math.max(1, Math.round(6 * (sek / 600) ** 0.65));   // bygg klart direkt, med mängdrabatt: 10 min = 6, 45 min = 16, 2 h = 30, 6 h = 62
