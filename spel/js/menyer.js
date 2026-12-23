// Menyerna och rutorna i Hospital Tycoon: Pixel Clinic. Två former: arket som glider upp nerifrån (listor med skroll)
// och den lilla rutan mitt på skärmen (belöningar, frågor). Allt i sjukhusets formspråk: gräddvitt ark med mintgrön
// remsa, runda och rundade knappar med läpp. Tryckytornas id används av guiden och testerna.
import * as G from './grafik.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import { NIVAER, ORTER, RUM, SAKER, SJUK, ROLLER, KOP, KOPORDNING, TEMAN, GAVOR, TURBO, MYNTPAKET, TIERNAMN, RUMORDNING, SJUKORDNING, rumNiva, utbyggPris, tierPris, traningPris, klarDia, SMITT, LAKARE, LAKARNAMN, BOKRADER, bokRad, PRYDNADER } from './data.js';
import { V, rekt, rumKlart, kanRum, personalI, sakerIRum, komfort, fart, stationer, anstall, special, lediga, placeraPersonal, bygg, sasong, dagStr, vecka, hjartan } from './varld.js';
import { C, FARG, kn, text, bredd, stycke, ikon, bild, panel, rundKnapp, knapp, matare, toast, tal, tid, radbryt } from './ui.js';
import * as P from './plattform.js';
import { VERSION } from './config.js';
import { installning, satt as sattLjud } from './ljud.js';

let F = {};
export function init(f){ F = f; }
const S = () => C.S, T = () => C.T;
const ljud = (n) => C.ljud(n);

export function oppna(typ, o = {}){
  C.modal = { typ, sk: 0, skMax: 0, ...o }; const m = C.modal, agt = S().kop;
  if(typ === 'valkommen') m.heli = !!o.full && !(agt.helikopter || agt.helasjukhuset) && F.salj(); if(typ === 'brist') m.kop = S().sessioner >= 2 && F.salj();   // högst ett erbjudande per besök
  if(typ === 'butik'){ P.h('butik_oppnad', { flik: o.flik || 'kop' }); }
  if(typ === 'kompisar'){ P.vanner.lista().then((l) => { if(C.modal?.typ === 'kompisar') C.modal.lista = l; }).catch(() => {}); }
  if(m.heli) P.h('erbjudande_visat', { kop: 'helikopter' });
}
export function stang(){ ljud('stang'); C.modal = null; }

// ---------- skroll i arken ----------
let skrollRegion = null, skrollFart = 0;
export function skrollStart(x, y){ const r = skrollRegion; skrollFart = 0; if(!r || !C.modal || x < r.x || y < r.y || x > r.x + r.w || y > r.y + r.h) return false; C.modal.sk0 = C.modal.sk; return true; }
export function skroll(dy, hjul = false){ const m = C.modal; if(!m) return; if(hjul){ m.sk = Math.max(0, Math.min(m.skMax, m.sk - dy)); return; } m.sk = Math.max(0, Math.min(m.skMax, (m.sk0 ?? m.sk) - dy)); skrollFart = -dy; }
export function skrollSlut(){ if(C.modal) C.modal.sk0 = null; }
export function utanfor(){ if(C.modal && !C.modal.las) stang(); }

// Arket: titel, stängknapp, flikar och en lista rader {h, rita(x, y, w, synlig)}
function ark(titel, ikonNamn, rader, o = {}){
  const m = C.modal, W = C.W, top = Math.max(C.st + 40, Math.round(C.H * (o.hog ? 0.12 : 0.24) / 2) * 2), h = C.H - top - 4;
  C.g.fillStyle = 'rgba(42,28,30,0.45)'; C.g.fillRect(0, 0, W, C.H);
  kn('bakgrund', 0, 0, W, top, () => stang());
  panel(6, top, Math.round((W - 12) / 2) * 2, Math.round(h / 2) * 2, 'papper');
  kn('ark', 6, top, W - 12, h, () => {});
  ikon(ikonNamn, 18, top + 10); text(titel, 56, top + 32, { storlek: 20, max: W - 130, farg: FARG.ljus, skugga: FARG.mork });
  rundKnapp('stang', W - 60, top + 4, 44, 'vit', 'stang', '', () => stang());
  let y0 = top + 56;
  if(o.flikar){ const fw = Math.floor((W - 36) / o.flikar.length);
    o.flikar.forEach(([id, namn], i) => { const akt = (m.flik || o.flikar[0][0]) === id; bild(G.flik(Math.round(fw / 2) - 1, 18, akt), 18 + i * fw, y0); text(namn, 18 + i * fw + fw / 2, y0 + 24, { just: 'center', storlek: 14, farg: akt ? FARG.text : FARG.gra, max: fw - 8 });
      kn('flik_' + id, 18 + i * fw, y0, fw, 36, () => { ljud('klick'); m.flik = id; m.sk = 0; }); });
    y0 += 42; }
  if(o.huvud){ y0 += o.huvud(18, y0, W - 36); }
  const regH = top + h - y0 - (o.fot ? o.fotH || 52 : 10) - C.sb * 0.5;
  skrollRegion = { x: 6, y: y0, w: W - 12, h: regH };
  const tot = rader.reduce((a, r) => a + r.h, 0); m.skMax = Math.max(0, tot - regH + 8);
  if(!m.sk0 && skrollFart){ m.sk = Math.max(0, Math.min(m.skMax, m.sk + skrollFart * 0.9)); skrollFart *= 0.9; if(Math.abs(skrollFart) < 0.5) skrollFart = 0; }
  const g = C.g; g.save(); g.beginPath(); g.rect(6, y0, W - 12, regH); g.clip();
  let y = y0 - Math.round(m.sk / 2) * 2;
  const kn0 = C.KN.length;
  for(const r of rader){ if(y + r.h > y0 - 4 && y < y0 + regH + 4) r.rita(18, y, W - 36); y += r.h; }
  g.restore();
  // K6: en lista som fortsätter under kanten tonas ut i tre band och säger hur många rader som är kvar
  if(m.skMax > 0 && m.sk < m.skMax - 4){ const yb = y0 + regH; let kvar = 0, yy = y0 - m.sk; for(const r of rader){ if(yy + r.h / 2 > yb) kvar++; yy += r.h; }
    for(let i = 0; i < 3; i++){ g.fillStyle = `rgba(255,248,236,${0.35 + i * 0.3})`; g.fillRect(8, yb - 36 + i * 12, W - 16, 12); }
    if(kvar > 0){ const t = L(['{0} more', '{0} till'], kvar), tw = bredd(t, 13), tx = W / 2 - tw / 2 + 8; g.fillStyle = FARG.gra;
      for(let i = 0; i < 4; i++) g.fillRect(tx - 18 + i * 2, yb - 16 + i * 2, 12 - i * 4, 2);
      text(t, tx, yb - 6, { storlek: 13, farg: FARG.gra }); } }
  // tryckytor utanför klippet tas bort
  for(let i = C.KN.length - 1; i >= kn0; i--){ const k = C.KN[i]; if(k.y + k.h / 2 < y0 || k.y + k.h / 2 > y0 + regH) C.KN.splice(i, 1); }
  if(m.skMax > 0){ const andel = regH / (tot + 8); const bh = Math.max(30, regH * andel), by = y0 + (regH - bh) * (m.sk / m.skMax); g.fillStyle = 'rgba(95,143,126,0.6)'; g.fillRect(W - 14, Math.round(by), 4, Math.round(bh)); }
  if(o.fot) o.fot(18, top + h - (o.fotH || 52) - C.sb * 0.5, W - 36);
}
// Rutan mitt på skärmen
function ruta(titel, ikonNamn, rita, h, o = {}){
  const W = Math.min(C.W - 28, 360), x = Math.round((C.W - W) / 4) * 2, y = Math.round((C.H - h) / 4) * 2;
  C.g.fillStyle = 'rgba(42,28,30,0.55)'; C.g.fillRect(0, 0, C.W, C.H);
  kn('bakgrund', 0, 0, C.W, C.H, () => { if(!o.las) stang(); });
  panel(x, y, Math.round(W / 2) * 2, Math.round(h / 2) * 2, 'papper'); kn('ruta', x, y, W, h, () => {});
  if(ikonNamn) ikon(ikonNamn, x + 12, y + 8);
  text(titel, x + (ikonNamn ? 50 : 16), y + 32, { storlek: 20, max: W - 110, farg: FARG.ljus, skugga: FARG.mork });
  if(!o.las) rundKnapp('stang', x + W - 54, y + 4, 44, 'vit', 'stang', '', () => stang());
  rita(x + 16, y + 56, W - 32, y + h);
}
// En listrad med ikon, rubrik, underrad och en knapp till höger
function rad(x, y, w, h, ik, rubrik, under, knappText, fn, o = {}){
  if(o.bakgrund !== false){ C.g.fillStyle = o.markerad ? 'rgba(242,184,75,0.25)' : 'rgba(95,143,126,0.10)'; C.g.fillRect(x, y + 2, w, h - 4); }
  if(typeof ik === 'string') ikon(ik, x + 6, y + h / 2 - 16); else if(ik) bild(ik, x + 23 - ik.width, y + h / 2 - ik.height);
  const kw = knappText ? Math.max(84, bredd(knappText, 14) + 24) : 0;
  text(rubrik, x + 46, y + (under ? h / 2 - 2 : h / 2 + 6), { storlek: 16, max: w - 56 - kw, farg: o.av ? FARG.gra : FARG.text });
  if(under) text(under, x + 46, y + h / 2 + 16, { storlek: 13, farg: FARG.gra, max: w - 56 - kw });
  if(o.id && T().glimtRad?.id === o.id){ const a = C.t - T().glimtRad.t; for(let i = 0; i < 3; i++){ const b = a - i * 0.12; if(b > 0 && b < 0.6) bild(G.glimt(Math.floor(b / 0.6 * 4)), x + 4 + i * 13, y + h / 2 - 20 + (i & 1) * 16); } }   // a8
  if(o.las) ikon('las', x + w - kw - 34, y + h / 2 - 16);
  if(knappText) knapp(o.id ? o.id + '_k' : 'radk', x + w - kw, y + h / 2 - 19, kw, 38, knappText, fn, { farg: o.farg || 'mint', av: o.knappAv, storlek: 14, ikon: o.knappIkon });
  if(o.id) kn(o.id, x, y + 2, w - (knappText ? kw + 4 : 0), h - 4, fn || (() => {}));
}
const R = (h, rita) => ({ h, rita });
// Diamanternas pris i riktiga pengar, där de används
const diaPris = (x, y) => { ikon('diamant', x, y, 1); text(`6 000 = ${P.prisText('diamanthog')}`, x + 22, y + 13, { storlek: 13, farg: FARG.gra }); };
const sitt = (sd) => !sd.platser ? null : sd.platser === 1 ? L(['1 seat', '1 sittplats']) : L(['{0} seats', '{0} sittplatser'], sd.platser);
// Träningen: samma sak från personallistan, den anställdas ruta och kölappen
// p3: någon anställs utan att det finns ett rum för rollen
const utanPlats = (p) => { if(!p.rum && p.roll !== 'vaktmastare') P.h('personal_utan_plats', { roll: p.roll, niva: S().niva + 1 }); };
// s5: vad läkaren är bra på
const specText = (d) => d.rum ? L(['{0} +{1} %', '{0} +{1} %'], L(RUM[d.rum].namn), Math.round(d.fart * 100)) : d.lugn ? L(['Everyone waits calmer', 'Alla väntar lugnare']) : d.mynt ? L(['Coins +{0} %', 'Mynt +{0} %'], Math.round(d.mynt * 100)) : L(['Happier patients', 'Gladare patienter']);
function valjLakare(rum = null){ const s = S(), alla = lediga(s), har = (n) => !LAKARE[n].rum || s.rum.some((r) => r.typ === LAKARE[n].rum); if(alla.length < 2 || !s.guide.klar) return false;
  const bland = (l) => l.map((n) => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); oppna('valjLakare', { rum, tre: [...bland(alla.filter(har)), ...bland(alla.filter((n) => !har(n)))].slice(0, 3) }); return true; }
function tranad(p){ p.skill++; F.spara(); F.hoppa(p); T().glimtRad = { id: 'pers_' + p.id, t: C.t }; ljud('pling'); toast(L(['{0} trained!', '{0} har tränat!'], p.namn), 'stjarna'); }

export function rita(dt){
  const m = C.modal; if(!m) return;
  const f = TYPER[m.typ]; if(!f){ C.modal = null; return; }
  // K16: rutan glider upp och tonas in på 0,2 s
  if(m.t0 == null) m.t0 = C.t; const a = Math.min(1, (C.t - m.t0) / 0.2), e = 1 - (1 - a) * (1 - a);
  if(a < 1){ C.g.save(); C.g.globalAlpha = 0.35 + 0.65 * e; C.g.translate(0, Math.round((1 - e) * 12) * 2); f(m, dt); C.g.restore(); } else f(m, dt);
}

const TYPER = {
  // ---------- Bygg: alla rumstyper ----------
  bygg(m){
    const s = S(), rader = RUMORDNING.map((typ) => R(64, (x, y, w) => {
      const d = RUM[typ], n = rumNiva(typ), antal = s.rum.filter((r) => r.typ === typ).length, last = n > s.niva, fullt = antal >= d.max;
      const under = last ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], n + 1) : fullt ? L(['Built {0}/{1}', 'Byggt {0}/{1}'], antal, d.max) : `${L(['Size', 'Storlek'])} ${d.storlek[0][0]}×${d.storlek[0][1]}` + (d.byggtid ? ' · ' + tid(d.byggtid) : '') + (antal ? ` · ${antal}/${d.max}` : ''), trangt = !last && !fullt && !F.farPlats(typ);
      rad(x, y, w, 64, 'rum_' + typ, L(d.namn), trangt ? L(['Does not fit right now', 'Får inte plats just nu']) + (antal ? ` · ${antal}/${d.max}` : '') : under, last || fullt ? null : (d.pris ? tal(d.pris) : L(['Free', 'Gratis'])), () => { if(last || fullt){ ljud('nej'); return; } ljud('klick'); F.borjaBygga(typ); },
        { id: 'bygg_' + typ, las: last, av: last || fullt, knappIkon: d.pris ? 'mynt' : null, knappAv: !last && !fullt && s.mynt < d.pris, markerad: !last && !fullt && !antal });
    }));
    ark(L(['Build a room', 'Bygg ett rum']), 'bygg', rader, { huvud: (x, y, w) => { stycke(L(['Rooms are built on the floor. Patients walk in through the door.', 'Rummen byggs på golvet. Patienterna går in genom dörren.']), x, y + 14, w, { storlek: 13, farg: FARG.gra }); return 42; } });
  },
  // ---------- u3: rummet får inte plats → ordna om golvet ----------
  ordna(m){
    ruta(L(['No space for it yet', 'Det får inte plats än']), 'rum_' + m.rumTyp, (x, y, w) => {
      stycke(L(['{0} needs a free spot on the floor. I can move the rooms so that it fits. Furniture and staff come along, and it costs nothing.', '{0} behöver en ledig yta på golvet. Rummen kan flyttas så att det får plats. Saker och personal följer med, och det kostar inget.'], L(RUM[m.rumTyp].namn)), x, y + 10, w, { storlek: 14, rad: 18 });
      knapp('ordnaJa', x, y + 104, w, 46, L(['Rearrange the floor', 'Ordna om golvet']), () => { ljud('klick'); F.ordnaGolvet(m.rumTyp); }, { farg: 'gul', ikon: 'flytta' });
      knapp('ordnaNej', x, y + 158, w, 40, L(['Not now', 'Inte nu']), () => stang(), { farg: 'vit', storlek: 13 }); }, 272);
  },
  // ---------- m2: kön till ett rum ----------
  ko(m){
    const s = S(), r = s.rum.find((q) => q.id === m.rum); if(!r){ C.modal = null; return; } const d = RUM[r.typ], n = T().ko?.[r.typ] || 0, antal = s.rum.filter((q) => q.typ === r.typ).length, last = rumNiva(r.typ) > s.niva;
    const p = s.rum.filter((q) => q.typ === r.typ).map((q) => personalI(s, q)).filter((q) => q && q.skill < 5).sort((a, b) => a.skill - b.skill)[0];
    ruta(L(d.namn), 'rum_' + r.typ, (x, y, w) => {
      stycke(n ? L(['{0} patients are waiting for this room. Here is how to go faster:', '{0} patienter väntar på det här rummet. Så går det fortare:'], n) : L(['The queue is gone. Well done!', 'Kön är borta. Bra jobbat!']), x, y + 10, w, { storlek: 14, rad: 18 });
      let yy = y + 82; const K = (id, t, fn, o) => { knapp(id, x, yy, w, 42, t, fn, { storlek: 14, ...o }); yy += 48; };
      if(p){ const pris = traningPris(p.roll, p.skill); K('koTrana', L(['Train {0} · {1}', 'Träna {0} · {1}'], p.namn, tal(pris)), () => { if(!F.betala(pris)) return; tranad(p); }, { farg: 'mint', ikon: 'uppgradera' }); }
      if(antal < d.max && !last) K('koBygg', L(['Build another · {0}', 'Bygg ett till · {0}'], tal(d.pris)), () => { if(s.mynt < d.pris){ F.betala(d.pris); return; } ljud('klick'); F.borjaBygga(r.typ); }, { farg: 'gul', ikon: 'bygg' });
      K('koRum', L(['Open the room', 'Öppna rummet']), () => { ljud('klick'); oppna('rum', { id: r.id }); }, { farg: 'vit' }); }, 150 + 48 * ((p ? 1 : 0) + (antal < d.max && !last ? 1 : 0) + 1));
  },
  // ---------- K22: för lite mynt (högst en gång per pass, aldrig i guiden) ----------
  brist(m){
    const paket = MYNTPAKET.find((q) => q.mynt >= m.saknas) || MYNTPAKET[MYNTPAKET.length - 1];
    ruta(L(['Not enough coins', 'Mynten räcker inte']), 'mynt', (x, y, w) => {
      stycke(L(['You need {0} more coins. Patients pay when they get well, so coins come in by themselves. Faster: swap diamonds for coins or get the Coffee Fund.', 'Det saknas {0} mynt. Patienterna betalar när de blir friska, så mynten kommer in av sig själva. Snabbare: byt diamanter mot mynt eller ta Kaffekassan.'], tal(m.saknas)), x, y + 10, w, { storlek: 14, rad: 18 });
      knapp('bristVanta', x, y + 112, w, 44, L(['Wait for the coins', 'Vänta på mynten']), () => stang(), { farg: 'vit', storlek: 14 });
      knapp('bristDia', x, y + 162, w, 44, L(['{0} coins for {1} diamonds', '{0} mynt för {1} diamanter'], paket.mynt.toLocaleString('sv-SE').replace(/\u00a0/g, ' '), paket.dia), () => { if(!F.betalaDia(paket.dia)) return; F.mynt(paket.mynt, 'kop'); F.spara(); C.modal = null; toast('+' + tal(paket.mynt), 'mynt'); for(let i = 0; i < 6; i++) F.flyg(C.W / 2 + (i - 2.5) * 12, C.H / 2, 'mynt', i * 0.07); }, { farg: 'mint', ikon: 'diamant', storlek: 14 });
      diaPris(x, y + (m.kop ? 262 : 212)); if(m.kop) knapp('bristKop', x, y + 212, w, 44, L(['Coffee Fund · {0}', 'Kaffekassan · {0}'], P.prisText('kaffekassa')), async () => { ljud('klick'); const r = await P.kop('kaffekassa', 'brist');
        if(r === 'web') toast(L(['Purchases work in the iPhone app.', 'Köp fungerar i iPhone-appen.']), 'butik'); else if(r === 'fel') toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'butik'); else if(r === 'ok' || r === true) C.modal = null; }, { farg: 'gul', ikon: 'kop_kaffekassa', storlek: 14 });
    }, m.kop ? 350 : 300);
  },
  // ---------- ett rum ----------
  rum(m){
    const s = S(), r = s.rum.find((r) => r.id === m.id); if(!r){ C.modal = null; return; }
    const d = RUM[r.typ], Rr = rekt(r), pers = personalI(s, r), klart = rumKlart(r), maxSteg = Math.min(3, NIVAER[s.niva].steg), saker = sakerIRum(s, r);
    const huvud = (x, y, w) => {
      let yy = y + 16;
      text(`${L(['Size', 'Storlek'])} ${Rr.b}×${Rr.h}` + (d.station.length ? ` · ${L(['Stations', 'Platser'])} ${stationer(r).length}` : '') + ` · ${L(['Comfort', 'Komfort'])} ${Math.round(komfort(s, r))}` + (d.roll ? ` · ${L(['Speed', 'Fart'])} +${Math.round((fart(s, r) - 1) * 100)} %` : ''), x, yy, { storlek: 13, farg: FARG.gra, max: w });
      yy += 10;
      if(d.roll){ if(pers){ bild(G.portratt(pers.roll, pers.look), x, yy + 4); text(`${pers.namn} · ${L(ROLLER[pers.roll].namn)}`, x + 50, yy + 24, { storlek: 15, max: w - 60 }); text('★'.repeat(pers.skill) + '☆'.repeat(5 - pers.skill), x + 50, yy + 42, { storlek: 13, farg: FARG.guld }); }
        else { text(L(['No {0} here yet.', 'Ingen {0} här än.'], L(ROLLER[d.roll].namn).toLowerCase()), x, yy + 30, { storlek: 15, farg: FARG.rod, max: w - 150 });
          const ledig = s.personal.find((p) => p.roll === d.roll && !p.rum);
          knapp('anstallHar', x + w - 140, yy + 8, 140, 38, ledig ? L(['Assign', 'Placera']) : tal(ROLLER[d.roll].pris), () => { if(ledig){ ledig.rum = r.id; ljud('klick'); bygg(s); return; } if(s.personal.length >= F.personalTak()){ toast(L(['Staff limit reached for this level.', 'Taket för personal på den här nivån är nått.']), 'personal'); ljud('nej'); return; } if(d.roll === 'lakare' && s.mynt >= ROLLER.lakare.pris && valjLakare(r.id)){ ljud('klick'); return; } if(!F.betala(ROLLER[d.roll].pris)) return; const p = anstall(s, d.roll); p.rum = r.id; bygg(s); F.spara(); toast(L(['{0} is on the way!', '{0} är på väg!'], p.namn), 'personal'); }, { farg: 'gul', ikon: ledig ? null : 'mynt', storlek: 14 }); }
        yy += 54; }
      // knappraden
      const knappar = [];
      if(!klart){ const sek = (r.bygger - Date.now()) / 1000; const gratis = !s.gratisKlar; knappar.push(['klarNu', L(['Finish ({0})', 'Bygg klart ({0})'], gratis ? L(['Free', 'Gratis']) : klarDia(sek)), () => { if(gratis || F.betalaDia(klarDia(sek))){ s.gratisKlar = true; P.h(gratis ? 'klar_gratis' : 'klar_dia', { rum: r.typ }); r.bygger = Date.now(); C.modal = null; F.spara(); toast(L(['Ready!', 'Klart!']), 'ok'); } }, 'gul', 'diamant']); }
      else if(d.saker.length) knappar.push(['stallut', L(['Place items', 'Ställ ut']), () => { ljud('klick'); oppna('saker', { rum: r.id }); }, 'gul', 'plus']);
      if(r.steg < 3 && r.typ !== 'ambulans'){ const pris = utbyggPris(r.typ, r.steg + 1), las = r.steg + 1 > maxSteg;
        knappar.push(['utbygg', las ? L(['Bigger: level {0}', 'Större: nivå {0}'], NIVAER.findIndex((n) => n.steg > r.steg) + 1) : L(['Enlarge {0}', 'Bygg ut {0}'], tal(pris)), () => { if(las){ ljud('nej'); toast(L(['Bigger rooms open at the next levels.', 'Större rum öppnas på nästa nivåer.']), 'las'); return; } utbygg(r, pris); }, las ? 'gra' : 'mint', 'utbygg']); }
      knappar.push(['tema', L(['Theme', 'Tema']), () => { ljud('klick'); oppna('tema', { rum: r.id }); }, 'bla', 'tema']);
      knappar.push(['flytta', L(['Move', 'Flytta']), () => { ljud('klick'); F.flyttaRum(r); }, 'vit', 'flytta']);
      if(r.typ !== 'reception') knappar.push(['riv', L(['Demolish', 'Riv']), () => { ljud('klick'); oppna('riv', { rum: r.id }); }, 'rod', 'salja']);
      const kw = (w - 8) / 2; knappar.forEach(([id, t, fn, farg, ik], i) => knapp(id, x + (i % 2) * (kw + 8), yy + 8 + Math.floor(i / 2) * 46, kw, 40, t, fn, { farg, ikon: ik, storlek: 13 })); const nere = yy + 10 + Math.ceil(knappar.length / 2) * 46, visa = !klart && s.gratisKlar; if(visa) diaPris(x, nere);
      return nere - y + (visa ? 24 : 6);
    };
    const rader = saker.map((sak) => R(60, (x, y, w) => {
      const sd = SAKER[sak.sak], maxT = NIVAER[s.niva].tier, kanUpp = sak.tier < 2 && !sd.pryd, uppLas = sak.tier + 1 > maxT, pris = kanUpp ? tierPris(sak.sak, sak.tier + 1) : 0;
      rad(x, y, w, 60, G.sakIkon(sak.sak), L(sd.namn), (sd.pryd ? L(['From the casebook', 'Från journalen']) : L(TIERNAMN[sak.tier])) + (sd.platser ? ' · ' + sitt(sd) : '') + (sd.komfort ? ' · ' + L(['comfort', 'komfort']) + ' +' + sd.komfort : ''),
        kanUpp ? (uppLas ? L(['Level {0}', 'Nivå {0}'], NIVAER.findIndex((n) => n.tier > sak.tier) + 1) : tal(pris)) : null,
        () => { if(uppLas){ ljud('nej'); toast(L(['Better equipment opens at level {0}.', 'Bättre utrustning öppnas på nivå {0}.'], NIVAER.findIndex((n) => n.tier > sak.tier) + 1), 'las'); return; } if(!F.betala(pris)) return; sak.tier++; bygg(s); F.spara(); F.glimtSak(sak); T().glimtRad = { id: 'saken' + sak.id, t: C.t }; ljud('pling'); toast(L(['{0} upgraded!', '{0} uppgraderad!'], L(sd.namn)), 'uppgradera'); },
        { id: 'saken' + sak.id, farg: 'mint', knappIkon: kanUpp && !uppLas ? 'uppgradera' : null, knappAv: uppLas });
      // flytta och sälja: små knappar bakom raden (tryck på ikonen)
      kn('sakFlytta' + sak.id, x, y + 4, 40, 52, () => { ljud('klick'); oppna('sak', { sak: sak.id }); });
    }));
    ark(L(d.namn), 'rum_' + r.typ, rader, { huvud, hog: true });
  },
  // ---------- en sak: flytta eller sälja ----------
  sak(m){
    const s = S(), sak = s.saker.find((q) => q.id === m.sak); if(!sak){ C.modal = null; return; } const sd = SAKER[sak.sak], r = s.rum.find((r) => r.id === sak.rum);
    const varde = Math.round(tierPris(sak.sak, sak.tier) * 0.4), sista = RUM[r.typ].station.includes(sak.sak) && sakerIRum(s, r).filter((q) => RUM[r.typ].station.includes(q.sak)).length <= 1;
    ruta(L(sd.namn), null, (x, y, w) => { bild(G.sak(sak.sak, sak.tier, 0), x, y); text(L(TIERNAMN[sak.tier]), x + 80, y + 20, { storlek: 15 });
      knapp('sakFlyttaK', x, y + 74, w, 42, L(['Move', 'Flytta']), () => { ljud('klick'); F.borjaSak(r, sak.sak, sak); }, { farg: 'mint', ikon: 'flytta' });
      knapp('sakSalj', x, y + 124, w, 42, sista ? L(['Last station, keep it', 'Sista platsen, behåll den']) : sd.pryd ? L(['Put away', 'Ställ undan']) : L(['Sell for {0}', 'Sälj för {0}'], tal(varde)), () => { if(sista){ ljud('nej'); return; } s.saker = s.saker.filter((q) => q !== sak); F.mynt(varde, 'kop'); bygg(s); F.spara(); ljud('mynt'); C.modal = null; }, { farg: sista ? 'gra' : 'rod', ikon: 'salja' }); }, 240);
  },
  // ---------- ställ ut saker i ett rum ----------
  saker(m){
    const s = S(), r = s.rum.find((r) => r.id === m.rum); if(!r){ C.modal = null; return; }
    const pryd = r.typ === 'vantrum' ? PRYDNADER.filter((q) => F.prydKvar(q) > 0) : [];
    const rader = pryd.concat(RUM[r.typ].saker).map((id) => R(64, (x, y, w) => { const sd = SAKER[id];
      const egen = [sd.station && !sd.platser ? L(['treatment spot', 'behandlingsplats']) : null, sitt(sd), sd.komfort ? L(['comfort +{0}', 'komfort +{0}'], sd.komfort) : null, sd.fart ? L(['speed +{0} %', 'fart +{0} %'], Math.round(sd.fart * 100)) : null].filter(Boolean).join(' · ');
      rad(x, y, w, 64, G.sakIkon(id), L(sd.namn), `${sd.b}×${sd.h} · ${egen}`, sd.pryd ? L(['Free', 'Gratis']) : tal(sd.pris), () => { ljud('klick'); if(s.mynt < sd.pris){ toast(L(['Not enough coins', 'Inte tillräckligt med mynt']), 'mynt'); ljud('nej'); return; } F.borjaSak(r, id); }, { id: 'sak_' + id, markerad: sd.pryd, knappIkon: sd.pryd ? null : 'mynt', knappAv: s.mynt < sd.pris }); }));
    ark(L(['Place items: {0}', 'Ställ ut: {0}'], L(RUM[r.typ].namn)), 'plus', rader, { hog: true });
  },
  tema(m){
    const s = S(), r = s.rum.find((r) => r.id === m.rum); if(!r){ C.modal = null; return; }
    const rader = Object.entries(TEMAN).map(([id, t]) => R(64, (x, y, w) => { const ager = s.teman[id], akt = r.tema === id;
      rad(x, y, w, 64, 'tema', L(t.namn), akt ? L(['In use', 'Används']) : ager ? L(['Owned', 'Ägs']) : L(['{0} diamonds', '{0} diamanter'], t.dia), akt ? null : ager ? L(['Use', 'Välj']) : L(['Try it', 'Prova']),
        () => { if(!ager){ ljud('klick'); F.provaTema(r, id); return; } r.tema = id; ljud('klick'); F.spara(); }, { id: 'tema_' + id, farg: ager ? 'mint' : 'gul', markerad: akt }); }));
    ark(L(['Room theme', 'Rumstema']), 'tema', rader, { huvud: (x, y) => { diaPris(x, y + 2); return 26; } });
  },
  riv(m){
    const s = S(), r = s.rum.find((r) => r.id === m.rum); if(!r){ C.modal = null; return; }
    const tillbaka = Math.round(RUM[r.typ].pris * 0.5 + sakerIRum(s, r).reduce((a, q) => a + tierPris(q.sak, q.tier) * 0.4, 0));
    ruta(L(['Demolish {0}?', 'Riva {0}?'], L(RUM[r.typ].namn).toLowerCase()), 'salja', (x, y, w) => {
      stycke(L(['You get {0} coins back for the room and its items. The staff stays and can be placed in another room.', 'Du får tillbaka {0} mynt för rummet och sakerna. Personalen stannar och kan placeras i ett annat rum.'], tal(tillbaka)), x, y + 10, w, { storlek: 15 });
      knapp('rivJa', x, y + 96, w / 2 - 6, 44, L(['Demolish', 'Riv']), () => { s.saker = s.saker.filter((q) => q.rum !== r.id); s.rum = s.rum.filter((q) => q !== r); for(const p of s.personal) if(p.rum === r.id) p.rum = null; T().upp.clear(); for(const p of T().pat){ p.slot = null; p.vag = []; if(p.lage !== 'gar_ut') p.lage = 'behov'; } F.mynt(tillbaka, 'kop'); bygg(s); placeraPersonal(s); F.spara(); ljud('bygg'); C.modal = null; }, { farg: 'rod' });
      knapp('rivNej', x + w / 2 + 6, y + 96, w / 2 - 6, 44, L(['Keep', 'Behåll']), () => stang(), { farg: 'mint' }); }, 216);
  },
  // ---------- personalen ----------
  personal(m){
    const s = S(), tak = F.personalTak();
    const roller = Object.keys(ROLLER);
    const rader = [];
    rader.push(R(34, (x, y) => text(L(['Hire', 'Anställ']) + ` · ${s.personal.length}/${tak}`, x + 4, y + 24, { storlek: 16, farg: FARG.mint })));
    for(const roll of roller){ const saknas = s.rum.some((r) => RUM[r.typ].roll === roll && !personalI(s, r) && rumKlart(r));
      rader.push(R(64, (x, y, w) => rad(x, y, w, 64, G.portratt(roll, 0), L(ROLLER[roll].namn), roll === 'vaktmastare' ? L(['Wipes up spills', 'Torkar upp fläckar']) : saknas ? L(['A room is waiting for one!', 'Ett rum väntar på en!']) : L(['Works in: {0}', 'Jobbar i: {0}'], RUMORDNING.filter((t) => RUM[t].roll === roll).slice(0, 3).map((t) => L(RUM[t].namn)).join(', ')),
        tal(ROLLER[roll].pris), () => { if(s.personal.length >= tak){ toast(L(['Staff limit reached. Reach the next level for more.', 'Taket för personal är nått. Nå nästa nivå för fler.']), 'personal'); ljud('nej'); return; } if(roll === 'lakare' && s.mynt >= ROLLER.lakare.pris && valjLakare()){ ljud('klick'); return; } if(!F.betala(ROLLER[roll].pris)) return; const p = anstall(s, roll); utanPlats(p); bygg(s); F.spara(); toast(L(['{0} is on the way!', '{0} är på väg!'], p.namn), 'personal'); },
        { id: 'anst_' + roll, knappIkon: 'mynt', markerad: saknas, knappAv: s.personal.length >= tak }))); }
    rader.push(R(64, (x, y, w) => rad(x, y, w, 64, 'bok', L(['Your doctors', 'Dina läkare']), L(['{0} of {1} met', '{0} av {1} träffade'], s.lakare.length, LAKARNAMN.length), L(['Show', 'Visa']), () => { ljud('klick'); oppna('lakarna'); }, { id: 'lakarna', farg: 'mint' })));
    rader.push(R(40, (x, y) => text(L(['Your staff', 'Din personal']), x + 4, y + 30, { storlek: 16, farg: FARG.mint })));
    for(const p of s.personal){ rader.push(R(64, (x, y, w) => { const r = s.rum.find((q) => q.id === p.rum);
      rad(x, y, w, 64, G.portratt(p.roll, p.look), `${p.namn} · ${L(ROLLER[p.roll].namn)}`, '★'.repeat(p.skill) + '☆'.repeat(5 - p.skill) + ' · ' + (r ? L(RUM[r.typ].namn) : p.roll === 'vaktmastare' ? L(['Corridors', 'Korridorerna']) : L(['No room', 'Inget rum'])) + (special(p) ? ' · ' + specText(special(p)) : ''),
        p.skill < 5 ? tal(traningPris(p.roll, p.skill)) : null, () => { if(!F.betala(traningPris(p.roll, p.skill))) return; tranad(p); }, { id: 'pers_' + p.id, knappIkon: 'uppgradera' }); })); }
    ark(L(['Staff', 'Personal']), 'personal', rader);
  },
  // ---------- s5: välj bland tre läkare ----------
  valjLakare(m){
    const s = S(); ruta(L(['Which doctor?', 'Vilken läkare?']), 'roll_lakare', (x, y, w) => { stycke(L(['A doctor with a room helps the whole hospital.', 'En läkare som har ett rum hjälper hela sjukhuset.']), x, y + 10, w, { storlek: 13, farg: FARG.gra, rad: 16 });
      m.tre.forEach((n, i) => { const yy = y + 44 + i * 98, d = LAKARE[n]; C.g.fillStyle = 'rgba(95,143,126,0.13)'; C.g.fillRect(x, yy, w, 90); bild(G.portratt('lakare', LAKARNAMN.indexOf(n)), x + 6, yy + 8, 3);
        text(L(['Dr {0}', 'Dr {0}'], n), x + 74, yy + 22, { storlek: 16 }); text(specText(d), x + 74, yy + 42, { storlek: 13, farg: FARG.mint, max: w - 80 }); stycke(L(d.text), x + 74, yy + 60, w - 84, { storlek: 12, farg: FARG.gra, rad: 14 });
        kn('lakare' + i, x, yy, w, 90, () => { if(!F.betala(ROLLER.lakare.pris)) return; const p = anstall(s, 'lakare', n), r = m.rum && s.rum.find((q) => q.id === m.rum); if(r && !personalI(s, r)) p.rum = r.id; utanPlats(p); bygg(s); F.spara(); P.h('lakare_vald', { namn: n }); C.modal = null; toast(L(['{0} is on the way!', '{0} är på väg!'], 'Dr ' + n), 'personal'); }); });
      text(L(['Costs {0} coins', 'Kostar {0} mynt'], tal(ROLLER.lakare.pris)), x, y + 352, { storlek: 13, farg: FARG.gra }); }, 440);
  },
  lakarna(){
    const s = S(), rader = LAKARNAMN.map((n, i) => R(72, (x, y, w) => { const har = s.lakare.includes(n), p = s.personal.find((q) => q.roll === 'lakare' && q.namn === n), d = LAKARE[n]; C.g.fillStyle = p ? 'rgba(92,184,76,0.18)' : 'rgba(95,143,126,0.13)'; C.g.fillRect(x, y + 2, w, 66);
      C.g.globalAlpha = har ? 1 : 0.35; bild(G.portratt('lakare', i), x + 8, y + 14); C.g.globalAlpha = 1; text(har ? L(['Dr {0}', 'Dr {0}'], n) : L(['Not met yet', 'Inte träffat än']), x + 58, y + 24, { storlek: 15, max: w - 66 }); text(specText(d), x + 58, y + 42, { storlek: 13, farg: FARG.mint, max: w - 66 });
      text(p ? (p.rum ? L(['Works here', 'Jobbar här']) : L(['No room', 'Inget rum'])) : har ? L(['Has worked here', 'Har jobbat här']) : L(['Hire more doctors', 'Anställ fler läkare']), x + 58, y + 60, { storlek: 12, farg: FARG.gra, max: w - 66 }); }));
    ark(L(['Doctors {0} of {1}', 'Läkare {0} av {1}'], s.lakare.length, LAKARNAMN.length), 'roll_lakare', rader, { hog: true });
  },
  anstalld(m){
    const s = S(), p = s.personal.find((q) => q.id === m.id); if(!p){ C.modal = null; return; } const r = s.rum.find((q) => q.id === p.rum);
    ruta(p.namn, null, (x, y, w) => { bild(G.portratt(p.roll, p.look), x, y, 4);
      text(L(ROLLER[p.roll].namn), x + 96, y + 20, { storlek: 16 }); text('★'.repeat(p.skill) + '☆'.repeat(5 - p.skill), x + 96, y + 44, { storlek: 16, farg: FARG.guld }); text((r ? L(RUM[r.typ].namn) : '') + (special(p) ? (r ? ' · ' : '') + specText(special(p)) : ''), x + 96, y + 68, { storlek: 14, farg: FARG.gra, max: w - 100 });
      if(p.skill < 5) knapp('trana', x, y + 96, w, 44, L(['Train for {0}', 'Träna för {0}'], tal(traningPris(p.roll, p.skill))), () => { if(!F.betala(traningPris(p.roll, p.skill))) return; tranad(p); }, { farg: 'mint', ikon: 'uppgradera' });
      knapp('sagUpp', x, y + 148, w, 40, L(['Let go…', 'Säg upp …']), () => { ljud('klick'); oppna('sagUpp', { id: p.id }); }, { farg: 'vit', storlek: 13 }); }, 260);
  },
  // u9: frågar först och visar vad som försvinner
  sagUpp(m){
    const s = S(), p = s.personal.find((q) => q.id === m.id); if(!p){ C.modal = null; return; } const r = s.rum.find((q) => q.id === p.rum); let kostat = 0; for(let i = 1; i < p.skill; i++) kostat += traningPris(p.roll, i);
    ruta(L(['Let {0} go?', 'Säga upp {0}?'], p.namn), null, (x, y, w) => { bild(G.portratt(p.roll, p.look), x, y, 4); text('★'.repeat(p.skill) + '☆'.repeat(5 - p.skill), x + 96, y + 20, { storlek: 16, farg: FARG.guld });
      stycke(kostat ? L(['The training cost {0} coins and will not come back.', 'Träningen kostade {0} mynt och kommer inte tillbaka.'], tal(kostat)) : L(['You get no coins back.', 'Du får inga mynt tillbaka.']), x + 96, y + 42, w - 96, { storlek: 13, farg: FARG.gra, rad: 16 });
      if(r) stycke(L(['{0} will have no staff until you hire someone new.', '{0} står utan personal tills du anställer någon ny.'], L(RUM[r.typ].namn)), x, y + 104, w, { storlek: 13, farg: FARG.rod, rad: 16 });
      knapp('sagUppNej', x, y + 146, w, 46, L(['Keep {0}', 'Behåll {0}'], p.namn), () => stang(), { farg: 'mint' });
      knapp('sagUppJa', x, y + 200, w, 40, L(['Let go', 'Säg upp']), () => { s.personal = s.personal.filter((q) => q !== p); placeraPersonal(s); F.spara(); C.modal = null; ljud('klick'); }, { farg: 'rod', storlek: 13 }); }, 312);
  },
  // ---------- butiken ----------
  butik(m){
    const s = S(), flik = m.flik || 'kop', rader = [];
    if(flik === 'kop'){
      const ordning = [...KOPORDNING].sort((a, b) => !!(KOP[a].once && s.kop[a]) - !!(KOP[b].once && s.kop[b]));   // K24: startpaketet överst, det man redan äger sist
      for(const k of ordning){ const d = KOP[k], ager = d.once && s.kop[k];
        const rh = Math.max(84, (d.marke ? 68 : 50) + radbryt(L(d.text), C.W - 36 - 160, 12).length * 15 - 2);   // raden växer med texten (inget rinner in i nästa)
        rader.push(R(rh, (x, y, w) => { C.g.fillStyle = m.markera === k ? 'rgba(242,184,75,0.3)' : 'rgba(95,143,126,0.10)'; C.g.fillRect(x, y + 2, w, rh - 4);
          ikon('kop_' + k, x + 6, y + 10); text(L(d.namn), x + 48, y + 28, { storlek: 17, max: w - 160 });
          if(d.marke) { const mt = L(d.marke), mw = bredd(mt, 12) + 12; C.g.fillStyle = FARG.rod; C.g.fillRect(x + 48, y + 34, mw, 18); text(mt, x + 54, y + 48, { storlek: 12, farg: FARG.ljus }); }
          stycke(L(d.text), x + 48, y + (d.marke ? 68 : 50), w - 160, { storlek: 12, farg: FARG.gra, rad: 15 });
          knapp('kop_' + k, x + w - 104, y + 22, 104, 42, ager ? L(['Owned', 'Ägs']) : P.prisText(k), async () => { if(ager){ ljud('nej'); return; } ljud('klick'); const r = await P.kop(k, 'butik');
            if(r === 'web') toast(L(['Purchases work in the iPhone app.', 'Köp fungerar i iPhone-appen.']), 'butik'); else if(r === 'fel') toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'butik'); else if(r === 'vantar') toast(L(['Waiting for approval…', 'Väntar på godkännande…']), 'klocka'); },
            { farg: ager ? 'gra' : k === 'guldstetoskop' ? 'gul' : 'mint', storlek: 15 }); })); }
      rader.push(R(56, (x, y, w) => knapp('aterstall', x, y + 8, w, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); }, { farg: 'vit', storlek: 14 })));
      rader.push(R(46, (x, y, w) => stycke(L(['No subscriptions. Every level can be finished without buying anything.', 'Inga prenumerationer. Alla nivåer går att klara utan att köpa något.']), x, y + 16, w, { storlek: 12, farg: FARG.gra, rad: 15 })));
    } else {
      const turbo = s.turboTill > Date.now();
      rader.push(R(64, (x, y, w) => rad(x, y, w, 64, 'turbo', L(['Turbo: double speed', 'Turbo: dubbel fart']), turbo ? L(['Active {0}', 'Aktiv {0}'], tid((s.turboTill - Date.now()) / 1000)) : L(['{0} minutes', '{0} minuter'], TURBO.min), F.gratisTurbo() ? L(['Free', 'Gratis']) : String(TURBO.dia), () => kopTurbo(), { id: 'diaTurbo', knappIkon: F.gratisTurbo() ? null : 'diamant' })));
      MYNTPAKET.forEach((p, i) => rader.push(R(64, (x, y, w) => rad(x, y, w, 64, 'mynt', L(['{0} coins', '{0} mynt'], tal(p.mynt)), L(['For your hospital', 'Till sjukhuset']), String(p.dia), () => { if(!F.betalaDia(p.dia)) return; F.mynt(p.mynt, 'kop'); F.spara(); toast('+' + tal(p.mynt), 'mynt'); }, { id: 'diaMynt' + i, knappIkon: 'diamant' }))));
      rader.push(R(64, (x, y, w) => rad(x, y, w, 64, 'kop_diamanthog', L(['More diamonds', 'Fler diamanter']), `6 000 = ${P.prisText('diamanthog')}`, L(['Shop', 'Butik']), () => { m.flik = 'kop'; m.markera = 'diamanthog'; m.sk = 0; }, { id: 'tillKop' })));
    }
    ark(L(['Shop', 'Butik']), 'butik', rader, { flikar: [['kop', L(['Offers', 'Erbjudanden'])], ['dia', L(['Diamonds', 'Diamanter'])]], hog: true });
  },
  // a9: tacket efter ett köp. Diamanterna flyger upp till räknaren och rutan visar vad man fick
  tack(m){
    const d = KOP[m.kop], G2 = { helasjukhuset: [['kop_guldstetoskop', KOP.guldstetoskop.namn], ['helikopter', KOP.helikopter.namn], ['tema', ['All room themes', 'Alla rumsteman']], ['diamant', '+10 000']], guldstetoskop: [['kop_guldstetoskop', ['Double coins from every patient', 'Dubbla mynt från varje patient']]],
      helikopter: [['helikopter', ['The till fills for 24 hours', 'Kassan fylls i 24 timmar']]], startpaket: [['diamant', '+800'], ['roll_skoterska', ['An extra nurse', 'En extra sjuksköterska']], ['tema', TEMAN.bla.namn]], diamanthog: [['diamant', '+6 000']], kaffekassa: [['mynt', '+2 000'], ['diamant', '+40']] }[m.kop] || [];
    if(!m.flog){ m.flog = true; for(let i = 0; i < 12; i++) F.flyg(C.W / 2 + (i % 6 - 2.5) * 16, C.H * 0.45 + (i > 5 ? 14 : 0), m.kop === 'guldstetoskop' || m.kop === 'helikopter' ? 'mynt' : 'dia', 0.25 + i * 0.07); }
    ruta(L(['Thank you!', 'Tack!']), 'kop_' + m.kop, (x, y, w) => { bild(G.portratt('lakare', 0), x, y + 2, 4); const hj = Math.round(Math.sin(C.t * 5) * 2) * 2; bild(G.hjartaLiten(), x + 70, y + 6 + hj, 4);
      stycke(L(['Dr Ingrid: "The whole hospital says thank you! Here is what you got:"', 'Dr Ingrid: «Hela sjukhuset tackar! Det här fick du:»']), x + 106, y + 18, w - 106, { storlek: 14, rad: 18 });
      G2.forEach(([ik, t], i) => { ikon(ik, x + 4, y + 98 + i * 36); text(Array.isArray(t) ? L(t) : t, x + 46, y + 120 + i * 36, { storlek: 15, max: w - 50 }); });
      knapp('tackOk', x, y + 108 + G2.length * 36, w, 46, L(['Great!', 'Toppen!']), () => stang(), { farg: 'gul' }); }, 222 + G2.length * 36); void d;
  },
  turbo(){
    const s = S(), aktiv = s.turboTill > Date.now();
    ruta(L(['Turbo', 'Turbo']), 'turbo', (x, y, w) => { stycke(aktiv ? L(['Everything runs at double speed for {0} more.', 'Allt går dubbelt så fort i {0} till.'], tid((s.turboTill - Date.now()) / 1000)) : L(['Patients, staff and treatments run at double speed for {0} minutes.', 'Patienter, personal och behandlingar går dubbelt så fort i {0} minuter.'], TURBO.min), x, y + 10, w, { storlek: 15 });
      if(F.gratisTurbo()) stycke(L(['The first one is free. After that it costs {0} diamonds.', 'Den första är gratis. Sedan kostar den {0} diamanter.'], TURBO.dia), x, y + 62, w, { storlek: 13, farg: FARG.mint, rad: 16 });
      knapp('turboKop', x, y + 100, w, 46, F.gratisTurbo() ? L(['Start for free', 'Starta gratis']) : L(['Start for {0}', 'Starta för {0}'], TURBO.dia), () => { kopTurbo(); C.modal = null; }, { farg: 'gul', ikon: F.gratisTurbo() ? 'turbo' : 'diamant' }); if(!F.gratisTurbo()) diaPris(x, y + 152); }, 236);
  },
  // ---------- mer: inställningar och länkar ----------
  mer(){
    const s = S(), inst = installning(), rader = [];
    const r2 = (id, ik, rub, under, fn) => rader.push(R(58, (x, y, w) => rad(x, y, w, 58, ik, rub, under, null, fn, { id })));
    r2('merBok', 'bok', L(['Casebook', 'Journal']), '', () => { ljud('klick'); oppna('bok'); });
    r2('merSasong', 'sasong', L(['This week', 'Veckan']), L(sasong(Date.now()).namn), () => { ljud('klick'); oppna('sasong'); });
    if(s.fjall) r2('merOrt', 'rum_ambulans', L(['Travel to {0}', 'Res till {0}'], L(ORTER[s.ort ? 0 : 1].namn)), F.parkKassa() ? L(['{0} coins are waiting there', '{0} mynt väntar där'], tal(F.parkKassa())) : '', () => { ljud('klick'); oppna('ort'); });
    r2('merKompisar', 'kompisar', L(['Friends', 'Kompisar']), '', () => { ljud('klick'); oppna('kompisar'); });
    if(P.gcFinns()) r2('merTopp', 'stjarna', L(['Leaderboard', 'Topplista']), L(['{0} cured this week', '{0} botade den här veckan'], F.toppen().n), async () => { ljud('klick'); if(!(await P.gcVisa(F.toppen().n))) toast(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center i Inställningar.']), 'stjarna'); });
    r2('merMusik', 'musik', L(['Music', 'Musik']), inst.musik ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('musik', !inst.musik); ljud('klick'); });
    r2('merLjud', 'ljud', L(['Sounds', 'Ljud']), inst.effekter ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('effekter', !inst.effekter); ljud('klick'); });
    r2('merNotis', 'notis', L(['Notifications', 'Notiser']), P.notisPa() ? L(['On', 'På']) : L(['Off', 'Av']), () => { P.satNotis(!P.notisPa()); ljud('klick'); });
    r2('merSprak', 'sprak', L(['Language', 'Språk']), langName(LANG), () => { ljud('klick'); oppna('sprak'); });
    r2('merGuide', 'guide', L(['Show the guide again', 'Visa guiden igen']), '', () => { F.guideStart(3); ljud('klick'); });
    r2('merMal', 'stjarna', L(['Goals and the 10 levels', 'Målen och de 10 nivåerna']), '', () => { ljud('klick'); oppna('mal'); });
    r2('merFler', 'fler', L(['More games from 8bitcat', 'Fler spel från 8bitcat']), '', () => { ljud('klick'); oppna('fler'); });
    r2('merDela', 'dela', L(['Share the game', 'Dela spelet']), '', () => { ljud('klick'); P.dela(); });
    r2('merBetyg', 'betyg', L(['Rate the game', 'Betygsätt spelet']), '', () => { ljud('klick'); P.betygKnapp(); });
    r2('merAterstall', 'aterstall', L(['Restore purchases', 'Återställ köp']), '', async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); });
    r2('merIntegritet', 'integritet', L(['Privacy', 'Integritet']), '', () => P.oppna(P.integritetUrl()));
    r2('merSupport', 'support', L(['Support', 'Support']), '', () => P.oppna(P.integritetUrl().replace('privacy', 'support')));
    rader.push(R(40, (x, y, w) => text(`Hospital Tycoon: Pixel Clinic ${VERSION}`, x + w / 2, y + 26, { just: 'center', storlek: 12, farg: FARG.gra })));
    ark(L(['More', 'Mer']), 'mer', rader);
    void s;
  },
  sprak(){ ark(L(['Language', 'Språk']), 'sprak', LANGS.map(([id, namn]) => R(52, (x, y, w) => rad(x, y, w, 52, null, namn, '', null, () => { ljud('klick'); F.spara(); setLang(id); }, { id: 'lang_' + id, markerad: id === LANG })))); },
  fler(){
    const l = P.flerSpel();
    ark(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'fler', l.map((a) => R(60, (x, y, w) => { const ik = P.flerIkon(a, 40); if(ik){ C.g.imageSmoothingEnabled = true; C.g.drawImage(ik, x + 4, y + 10, 40, 40); C.g.imageSmoothingEnabled = false; } else ikon('fler', x + 6, y + 14);
      rad(x, y, w, 60, null, a.namn, 'App Store', L(['Open', 'Öppna']), () => P.oppnaSpel(a), { id: 'fler_' + a.id, bakgrund: false }); })));
  },
  // ---------- kompisar ----------
  kompisar(m){
    const v = P.vanner, kod = v.kod(), l = m.lista?.vanner || v.cachad()?.vanner || [];
    const rader = l.map((f) => R(56, (x, y, w) => rad(x, y, w, 56, f.inne ? 'hjarta' : 'kompisar', f.namn || f.kod, L(['Level {0}', 'Nivå {0}'], f.rang || 1) + (f.stjarnor ? ' · ' + L(['{0} cured today', '{0} botade i dag'], f.stjarnor) : '') + (f.inne ? ' · ' + L(['playing now', 'spelar nu']) : ''), null, null)));
    if(!l.length) rader.push(R(80, (x, y, w) => stycke(L(['No friends yet. Share your code and see whose hospital grows fastest!', 'Inga kompisar än. Dela din kod och se vems sjukhus som växer snabbast!']), x, y + 20, w, { storlek: 14, farg: FARG.gra })));
    ark(L(['Friends', 'Kompisar']), 'kompisar', rader, { huvud: (x, y, w) => {
      text(L(['My code', 'Min kod']), x, y + 18, { storlek: 13, farg: FARG.gra }); text(kod ? kod.replace(/(\d{3})(\d{3})/, '$1 $2') : '…', x, y + 46, { storlek: 26 });
      knapp('vanDela', x + w - 132, y + 4, 132, 40, L(['Invite', 'Bjud in']), () => { const t = L(['Join me in Hospital Tycoon: Pixel Clinic! My friend code: {0}', 'Spela Hospital Tycoon: Pixel Clinic med mig! Min kompiskod: {0}'], kod || ''); window.flerspel8 ? window.flerspel8.dela({ id: '6850293039', titel: 'Hospital Tycoon: Pixel Clinic', text: t }) : P.dela(); }, { farg: 'gul', ikon: 'dela', storlek: 14 });
      knapp('vanLagg', x, y + 58, w, 40, L(['Add a friend\'s code', 'Lägg till en kompis kod']), async () => { const k = window.prompt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || ''); if(!k) return; const r = await v.laggTill(v.kodUrLank(k) || k); toast(r?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompisar'); if(r?.ok) m.lista = { vanner: r.vanner }; }, { farg: 'mint', ikon: 'plus', storlek: 14 });
      return 108; } });
    if(!kod) P.vanner.reg({}).catch(() => {});
  },
  // ---------- dagens gåva ----------
  gava(){
    const s = S(), klar = s.gava.senast !== dagStr(), igar = dagStr(Date.now() - 864e5), forlat = s.gava.senast === dagStr(Date.now() - 2 * 864e5) && s.gava.forlat !== vecka(), svit = klar ? (s.gava.senast === igar || forlat ? (s.gava.svit | 0) + 1 : 1) : s.gava.svit | 0;   // en missad dag i veckan förlåts
    ruta(L(['Daily gift', 'Dagens gåva']), 'gava', (x, y, w) => {
      text(L(['Days in a row: {0} (+{1} % coins)', 'Dagar i rad: {0} (+{1} % mynt)'], svit, Math.min(100, (svit - 1) * 10)), x, y + 12, { storlek: 14, farg: FARG.mint });
      const kw = Math.floor((w - 18) / 4);
      GAVOR.forEach((gv, i) => { const cx = x + (i % 4) * (kw + 6), cy = y + 26 + Math.floor(i / 4) * 86, nu = i === s.gava.kort % 7, tagen = i < s.gava.kort % 7 || (!klar && nu);
        C.g.fillStyle = nu && klar ? 'rgba(242,184,75,0.45)' : tagen ? 'rgba(138,126,120,0.2)' : 'rgba(95,143,126,0.15)'; C.g.fillRect(cx, cy, kw, 80);
        text(L(['Day {0}', 'Dag {0}'], i + 1), cx + kw / 2, cy + 16, { just: 'center', storlek: 12, farg: FARG.gra });
        ikon(gv.dia && !gv.mynt ? 'diamant' : i === 6 ? 'gava' : 'mynt', cx + kw / 2 - 16, cy + 20); text(gv.dia && !gv.mynt ? '+' + gv.dia : '+' + tal(gv.mynt), cx + kw / 2, cy + 72, { just: 'center', storlek: 13 });
        if(tagen) ikon('ok', cx + kw - 30, cy + 2); });
      knapp('gavaTa', x, y + 206, w, 46, klar ? L(['Collect', 'Hämta']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if(!klar){ ljud('nej'); return; }
        const gv = GAVOR[s.gava.kort % 7], f = 1 + Math.min(1, (svit - 1) * 0.1); if(gv.mynt) F.mynt(Math.round(gv.mynt * f), 'kop'); if(gv.dia) s.dia += gv.dia;
        s.gava = { senast: dagStr(), kort: (s.gava.kort + 1) % 7, svit, forlat: forlat ? vecka() : s.gava.forlat }; F.spara(); ljud('gava'); F.fest(C.W / 2, C.H / 2);
        for(let i = 0; i < 6; i++) F.flyg(x + w / 2 + (i - 2.5) * 10, y + 200, gv.dia && !gv.mynt ? 'dia' : 'mynt', i * 0.07); toast(L(['Gift collected!', 'Gåvan är hämtad!']), 'gava'); C.modal = null; }, { farg: klar ? 'gul' : 'gra' }); }, 330);
  },
  // ---------- dagens uppdrag ----------
  uppdrag(){
    const s = S(), l = s.dag.uppdrag;
    const t = (u) => u.typ === 'bota' ? L(['Cure {0} patients', 'Bota {0} patienter'], u.n) : u.typ === 'tjana' ? L(['Earn {0} coins', 'Tjäna {0} mynt'], tal(u.n)) : u.typ === 'saker' ? L(['Place {0} items', 'Ställ ut {0} saker'], u.n) : u.typ === 'sjuk' ? L(['Cure {0}× {1}', 'Bota {0} × {1}'], u.n, L(SJUK[u.sjuk].namn)) : L(['Handle {0} emergency', 'Klara {0} akutfall'], u.n);
    ark(L(['Today\'s tasks', 'Dagens uppdrag']), 'uppdrag', l.map((u, i) => R(84, (x, y, w) => { const v = Math.min(u.n, F.uppdragVarde(u)), klar = v >= u.n;
      rad(x, y, w, 84, u.typ === 'sjuk' ? 'sjuk_' + SJUK[u.sjuk].symptom : 'uppdrag', t(u), `${tal(v)}/${tal(u.n)}`, u.tagen ? L(['Done', 'Klar']) : klar ? L(['Collect', 'Hämta']) : '+' + u.dia,
        () => { if(u.tagen || !klar) return; u.tagen = true; s.dia += u.dia; F.mynt(50 + s.niva * 40, 'kop'); F.spara(); ljud('gava'); toast(L(['+{0} diamonds', '+{0} diamanter'], u.dia), 'diamant'); }, { id: 'uppdrag' + i, farg: klar ? 'gul' : 'vit', knappIkon: u.tagen ? null : 'diamant', knappAv: u.tagen });
      matare(x + 46, y + 70, w - 160, 8, v / u.n, 'gron'); })), { huvud: (x, y, w) => { stycke(L(['New tasks every day. A rare patient also visits once a day.', 'Nya uppdrag varje dag. En sällsynt patient kommer också en gång om dagen.']), x, y + 14, w, { storlek: 13, farg: FARG.gra }); const a = s.dag.arg; if(!a?.n) return 34;
      const [t2, n2] = Object.entries(a.rum).sort((p, q) => q[1] - p[1])[0];   // m5: vad de arga väntade på
      ikon('rum_' + t2, x, y + 42); stycke(L(['Left angry today: {0}. {1} of them waited for: {2}', 'Gick arga i dag: {0}. {1} av dem väntade på: {2}'], a.n, n2, L(RUM[t2].namn)), x + 40, y + 56, w - 40, { storlek: 13, farg: FARG.rod, rad: 16 }); return 88; } });
  },
  // ---------- journalboken (samlingen av sjukdomar) ----------
  bok(){
    const s = S(), alla = SJUKORDNING, kol = 3, rader = [];
    const antal = alla.filter((k) => s.bok[k]).length;
    for(let i = 0; i < alla.length; i += kol){ const n = i / kol, hel = n < BOKRADER, pr = PRYDNADER[n % PRYDNADER.length], st = hel ? bokRad(n).filter((k) => (s.bok[k] || 0) >= 3).length : 0; rader.push(R(hel ? 138 : 106, (x, y, w) => { const cw = (w - (kol - 1) * 8) / kol;
      for(let j = 0; j < kol && i + j < alla.length; j++){ const k = alla[i + j], d = SJUK[k], har = s.bok[k] || 0, cx = x + j * (cw + 8);
        C.g.fillStyle = d.sallsynt ? 'rgba(242,184,75,0.25)' : d.jul ? 'rgba(224,87,74,0.15)' : 'rgba(95,143,126,0.13)'; C.g.fillRect(cx, y + 2, cw, 98);
        C.g.globalAlpha = har ? 1 : 0.25; ikon('sjuk_' + d.symptom, cx + cw / 2 - 16, y + 10); C.g.globalAlpha = 1;
        stycke(har ? L(d.namn) : d.jul ? L(['Christmas', 'Jul']) : '???', cx + cw / 2, y + 62, cw - 8, { storlek: 13, just: 'center', rad: 15 });
        if(har >= 3) ikon('stjarna', cx + cw - 34, y + 2); else if(har) text(har + '/3', cx + cw - 6, y + 22, { just: 'right', storlek: 12, farg: FARG.gra });
        kn('bok_' + k, cx, y + 2, cw, 98, () => { if(har){ ljud('klick'); oppna('bokKort', { sjuk: k, visa: true }); } }); }
      if(hel){ const klar = s.bokRader.includes(n); C.g.fillStyle = klar ? 'rgba(92,184,76,0.22)' : 'rgba(95,143,126,0.08)'; C.g.fillRect(x, y + 100, w, 30); ikon(klar ? 'ok' : 'gava', x + 4, y + 99); text(klar ? L(['{0} is in the waiting room list', '{0} finns under Ställ ut i väntrummet'], L(SAKER[pr].namn)) : L(['{0}/3 stars gives: {1}', '{0}/3 stjärnor ger: {1}'], st, L(SAKER[pr].namn)), x + 42, y + 120, { storlek: 13, max: w - 50, farg: klar ? FARG.text : FARG.gra }); } })); }
    ark(L(['Casebook', 'Journalboken']), 'bok', rader, { huvud: (x, y, w) => { text(L(['{0} of {1} illnesses cured', '{0} av {1} sjukdomar botade'], antal, alla.length), x, y + 16, { storlek: 14, farg: FARG.mint, max: w }); stycke(L(['Cure an illness three times to get its star.', 'Bota en sjukdom tre gånger så får den en stjärna.']), x, y + 34, w, { storlek: 12, farg: FARG.gra }); return 44; } });
  },
  bokKort(m){
    const d = SJUK[m.sjuk];
    ruta(L(d.namn), 'bok', (x, y, w) => { if(!m.visa) text(d.sallsynt ? L(['Rare case! +15 diamonds', 'Sällsynt fall! +15 diamanter']) : L(['New in the casebook', 'Nytt i journalboken']), x, y + 10, { storlek: 15, farg: FARG.rod });
      G.figur(C.g, { roll: d.barn ? 'barn' : 'patient', look: 3, anim: 'idle', dir: 0, fi: Math.floor(C.t * 8), symptom: d.symptom }, x + 40, y + 110);
      stycke(L(d.text), x + 90, y + 46, w - 90, { storlek: 14 });
      const rumL = d.vag.length ? d.vag.map((t) => L(RUM[t].namn)).join(' → ') : L(['Exam room', 'Undersökningsrum']);
      stycke(L(['Treatment: {0}', 'Behandling: {0}'], rumL), x, y + 140, w, { storlek: 13, farg: FARG.gra });
      knapp('bokOk', x, y + 176, w, 44, L(['Great!', 'Toppen!']), () => stang(), { farg: 'mint' }); }, 300);
  },
  // ---------- målen och de tio nivåerna ----------
  mal(m){
    const s = S(), niva = NIVAER[s.niva], rader = [];
    rader.push(R(44, (x, y) => text(L(['Level {0}', 'Nivå {0}'], s.niva + 1) + '/' + NIVAER.length + ': ' + F.sjukhusNamn(), x + 4, y + 30, { storlek: 17, farg: FARG.mint })));
    niva.mal.forEach((mm, i) => rader.push(R(62, (x, y, w) => { const [a, b] = F.malVarde(mm), klar = a >= b;
      rad(x, y, w, 62, klar ? 'ok' : 'stjarna', F.malText(mm), `${tal(Math.min(a, b))}/${tal(b)}`, null, null, { id: 'mal' + i, markerad: klar }); matare(x + 46, y + 50, w - 60, 8, a / b, klar ? 'gron' : 'gul'); })));
    // p5: guldstetoskopet visas där det hjälper, en gång per nivå
    const mm0 = niva.mal.find((q) => q.typ === 'mynt'); if(mm0 && F.malVarde(mm0)[0] < mm0.n && !s.kop.guldstetoskop && !s.kop.helasjukhuset && (m.stet ??= s.stet !== s.niva && F.salj())){ if(s.stet !== s.niva){ s.stet = s.niva; P.h('erbjudande_visat', { kop: 'guldstetoskop' }); }
      rader.push(R(64, (x, y, w) => rad(x, y, w, 64, 'kop_guldstetoskop', L(['Twice as fast', 'Dubbelt så fort']), L(['With the Golden Stethoscope', 'Med Guldstetoskopet']), P.prisText('guldstetoskop'), () => { ljud('klick'); oppna('butik', { markera: 'guldstetoskop' }); }, { id: 'malStet', farg: 'gul', markerad: true }))); }
    if(F.nivaKlar()) rader.push(R(64, (x, y, w) => knapp('nastaNiva', x, y + 8, w, 48, L(['Open level {0}!', 'Öppna nivå {0}!'], s.niva + 2), () => { C.modal = null; F.nastaNiva(); }, { farg: 'gul', ikon: 'stjarna' })));
    rader.push(R(44, (x, y) => text(s.ort ? L(['The road to the summit', 'Vägen till toppen']) : L(['The road to the town hospital', 'Vägen till stadens sjukhus']), x + 4, y + 32, { storlek: 16, farg: FARG.mint })));
    NIVAER.forEach((n, i) => rader.push(R(70, (x, y, w) => { const nu = i === s.niva, klar = i < s.niva, las = i > s.niva;
      C.g.fillStyle = nu ? 'rgba(242,184,75,0.3)' : 'rgba(95,143,126,0.10)'; C.g.fillRect(x, y + 2, w, 66);
      text(String(i + 1), x + 22, y + 42, { just: 'center', storlek: 22, farg: klar ? FARG.gron : las ? FARG.gra : FARG.rod });
      text(L(n.namn), x + 48, y + 28, { storlek: 16, max: w - 60, farg: las ? FARG.gra : FARG.text });
      text(`${n.golv[0]}×${n.golv[1]} · ` + (klar ? L(['Done', 'Klar']) : nu ? L(['Now', 'Nu']) : L(['Locked', 'Låst'])), x + 48, y + 48, { storlek: 12, farg: FARG.gra });
      n.nya.slice(0, 4).forEach((t, j) => { C.g.globalAlpha = las ? 0.45 : 1; ikon('rum_' + t, x + w - 36 - j * 34, y + 18); C.g.globalAlpha = 1; });
      if(las) ikon('las', x + w - 40 - Math.min(4, n.nya.length) * 34, y + 18); })));
    // s7: det andra sjukhuset
    rader.push(R(74, (x, y, w) => rad(x, y + 6, w, 64, s.fjall ? 'rum_ambulans' : 'las', L(ORTER[s.ort ? 0 : 1].namn), s.fjall ? L(['Another hospital of yours', 'Ett sjukhus till']) : L(['Opens when level 10 is complete', 'Öppnar när nivå 10 är klar']), s.fjall ? L(['Travel', 'Res']) : null, s.fjall ? () => { ljud('klick'); oppna('ort'); } : null, { id: 'malOrt', markerad: s.fjall })));
    ark(L(['Goals', 'Mål']), 'stjarna', rader, { hog: true });
  },
  nyNiva(){
    const s = S(), n = NIVAER[s.niva];
    ruta(L(['Level {0}!', 'Nivå {0}!'], s.niva + 1), 'stjarna', (x, y, w) => { text(F.sjukhusNamn(), x, y + 14, { storlek: 18, farg: FARG.mint, max: w });
      stycke(L(['The floor has grown to {0}×{1}. New rooms:', 'Golvet har vuxit till {0}×{1}. Nya rum:'], n.golv[0], n.golv[1]), x, y + 46, w, { storlek: 14 });
      n.nya.forEach((t, i) => { ikon('rum_' + t, x + (i % 2) * (w / 2), y + 74 + Math.floor(i / 2) * 40); text(L(RUM[t].namn), x + (i % 2) * (w / 2) + 38, y + 96 + Math.floor(i / 2) * 40, { storlek: 13, max: w / 2 - 40 }); });
      if(n.steg > NIVAER[s.niva - 1].steg) text(L(['Rooms can now be enlarged one more step.', 'Rummen kan nu byggas ut ett steg till.']), x, y + 168, { storlek: 13, farg: FARG.gra, max: w });
      if(n.tier > NIVAER[s.niva - 1].tier) text(L(['Better equipment can be bought.', 'Bättre utrustning kan köpas.']), x, y + 148, { storlek: 13, farg: FARG.gra, max: w });
      knapp('nyNivaOk', x, y + 186, w, 46, L(['Build!', 'Bygg!']), () => stang(), { farg: 'gul', ikon: 'bygg' }); }, 300);
  },
  sasong(){
    const s = sasong(Date.now());
    ruta(L(s.namn), 'sasong', (x, y, w) => { stycke(L(s.text), x, y + 12, w, { storlek: 15 }); stycke(s.id === 'jul' ? L(['Until January 6.', 'Till och med 6 januari.']) : L(['A new season starts every Monday.', 'En ny säsong börjar varje måndag.']), x, y + 90, w, { storlek: 13, farg: FARG.gra });
      knapp('sasongOk', x, y + 122, w, 44, L(['OK', 'Okej']), () => stang(), { farg: 'mint' }); }, 240);
  },
  // ---------- erbjudandena ----------
  erbjudande(){
    const k = 'startpaket', d = KOP[k], rader = [['diamant', '800'], ['roll_skoterska', L(['An extra nurse', 'En extra sjuksköterska'])], ['tema', L(['The {0} room theme', 'Rumstemat {0}'], L(TEMAN.bla.namn))]];
    ruta(L(d.namn), 'kop_startpaket', (x, y, w) => { stycke(L(['A good start for your hospital. One time only, no subscription.', 'En bra start för sjukhuset. Köps en gång, ingen prenumeration.']), x, y + 12, w, { storlek: 14, rad: 18 });
      rader.forEach(([ik, t], i) => { ikon(ik, x + 4, y + 52 + i * 38); text(t, x + 46, y + 74 + i * 38, { storlek: 15, max: w - 50 }); });
      knapp('erbjudandeKop', x, y + 180, w, 48, P.prisText(k), async () => { const r = await P.kop(k, 'erbjudande'); if(r === 'ok') C.modal = null; else if(r === 'web') toast(L(['Purchases work in the iPhone app.', 'Köp fungerar i iPhone-appen.']), 'butik'); }, { farg: 'gul' });
      knapp('erbjudandeNej', x, y + 236, w, 38, L(['Maybe later', 'Kanske senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 340);
  },
  // ---------- s3: dagens rond ----------
  rond(m){
    const q = m.q, stor = Object.entries(q.ko || {}).filter(([t]) => t !== 'vantrum').sort((a, b) => b[1] - a[1])[0], f = m.f || (m.f = forslag(stor));
    ruta(L(['Today\'s round', 'Dagens rond']), 'uppdrag', (x, y, w) => { bild(G.portratt('lakare', 0), x, y, 3); stycke(L(['Dr Ingrid: "This is how it went last time."', 'Dr Ingrid: «Så här gick det förra gången.»']), x + 76, y + 18, w - 76, { storlek: 14, rad: 18 });
      const r3 = (i, ik, t, farg) => { ikon(ik, x + 4, y + 68 + i * 36); text(t, x + 46, y + 90 + i * 36, { storlek: 15, max: w - 50, farg }); };
      r3(0, 'hjarta', L(['Cured: {0}', 'Botade: {0}'], q.bota)); r3(1, 'sjuk_hosta', L(['Left angry: {0}', 'Gick arga: {0}'], q.arg), q.arg ? FARG.rod : undefined); r3(2, stor && stor[1] > 1 ? 'rum_' + stor[0] : 'ok', stor && stor[1] > 1 ? L(['Longest queue: {0} ({1})', 'Längsta kön: {0} ({1})'], L(RUM[stor[0]].namn), stor[1]) : L(['No long queues', 'Inga långa köer']));
      C.g.fillStyle = 'rgba(242,184,75,0.25)'; C.g.fillRect(x, y + 178, w, 62); text(L(['Suggestion', 'Förslag']), x + 10, y + 196, { storlek: 13, farg: FARG.mint }); stycke(f.text, x + 10, y + 214, w - 20, { storlek: 14, rad: 17 });
      knapp('rondGor', x, y + 250, w, 46, f.knapp, () => { ljud('klick'); C.modal = null; f.fn(); }, { farg: 'gul' }); knapp('rondNej', x, y + 302, w, 38, L(['Later', 'Senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 410);
  },
  // ---------- s4: stora smittdagen ----------
  smitt(){
    ruta(L(['The Big Outbreak', 'Stora smittdagen']), 'sjuk_hosta', (x, y, w) => { stycke(L(['Everyone is sneezing! For {0} minutes twice as many patients come in. Cure {1} of them and you get {2} diamonds.', 'Alla nyser! I {0} minuter kommer dubbelt så många patienter. Bota {1} av dem så får du {2} diamanter.'], SMITT.sek / 60, SMITT.mal(S().niva), SMITT.dia), x, y + 12, w, { storlek: 15, rad: 19 });
      stycke(L(['Once a day.', 'En gång om dagen.']), x, y + 112, w, { storlek: 13, farg: FARG.gra });
      knapp('smittJa', x, y + 128, w, 46, L(['Bring them in!', 'Släpp in dem!']), () => F.smittStart(), { farg: 'gul' }); knapp('smittNej', x, y + 182, w, 38, L(['Not now', 'Inte nu']), () => stang(), { farg: 'vit', storlek: 13 }); }, 290);
  },
  // ---------- s6: operera själv ----------
  opera(m){
    const TX = [L(['Tap the toys to pick them out', 'Tryck på leksakerna och plocka ut dem']), L(['Sew! Tap the glowing stitch', 'Sy! Tryck på stygnet som lyser']), L(['Put on the plaster', 'Sätt på plåstret'])];
    const nu = C.t, dt = m.sist ? Math.min(0.1, nu - m.sist) : 0; m.sist = nu; if(m.gar && !m.klar){ m.tid -= dt; if(m.tid <= 0){ m.klar = true; m.st = 0; ljud('gava'); } }
    if(m.steg === 3 && !m.klar && (m.vanta = (m.vanta || 0) + dt) > 0.7){ m.klar = true; m.st = F.operaKlar(m); }
    ruta(L(['Operating room', 'Operationen']), 'rum_operation', (x, y, w) => {
      if(m.klar){ text(m.st ? L(['Well done, doctor!', 'Snyggt jobbat, doktorn!']) : L(['Time is up. Your doctor finishes the job.', 'Tiden är slut. Läkaren gör klart.']), x + w / 2, y + 24, { just: 'center', storlek: 15, max: w }); for(let i = 0; i < 3; i++){ C.g.globalAlpha = i < m.st ? 1 : 0.25; ikon('stjarna', x + w / 2 - 84 + i * 58, y + 48, 3); } C.g.globalAlpha = 1;
        if(m.st) stycke(L(['The patient pays {0} % more.', 'Patienten betalar {0} % mer.'], m.st * 25), x + w / 2, y + 126, w, { just: 'center', storlek: 14 }); knapp('operaOk', x, y + 158, w, 46, L(['Great!', 'Toppen!']), () => stang(), { farg: 'gul' }); return; }
      text(TX[Math.min(2, m.steg)], x + w / 2, y + 14, { just: 'center', storlek: 15, max: w }); matare(x, y + 26, w, 10, m.tid / 15, m.tid > 5 ? 'gron' : 'gul');
      const bx = Math.round((x + w / 2 - 150) / 2) * 2, by = Math.round(y / 2) * 2 + 44, tr = (id, px, py, fn) => kn(id, bx + px * 2 - 26, by + py * 2 - 26, 52, 52, () => { m.gar = true; fn(); }); bild(G.opScen(Math.min(2, m.steg), m.sydda, m.steg === 3), bx, by);
      const puls = Math.round(Math.sin(C.t * 7)) * 2;
      if(m.steg === 0) m.saker.forEach((k, i) => { if(m.tagna.includes(i)) return; const [px, py] = G.OPSAKER[i]; bild(G.opSak(k), bx + px * 2 - 20, by + py * 2 - 20 + (i % 2 ? puls : -puls)); tr('opSak' + i, px, py, () => { m.tagna.push(i); ljud('pling'); if(m.tagna.length === m.saker.length) m.steg = 1; }); });
      if(m.steg === 1){ const [px, py] = G.OPSTYGN[m.sydda]; C.g.fillStyle = 'rgba(255,208,80,0.55)'; const r = 14 + puls; C.g.fillRect(bx + px * 2 - r, by + py * 2 - r, r * 2, r * 2); C.g.fillStyle = '#3a6ea8'; C.g.fillRect(bx + px * 2 - 2, by + py * 2 - 8, 4, 18); tr('opStygn', px, py, () => { m.sydda++; ljud('klick'); if(m.sydda === G.OPSTYGN.length) m.steg = 2; }); }
      if(m.steg === 2){ C.g.fillStyle = 'rgba(255,208,80,0.45)'; C.g.fillRect(bx + 94 - puls, by + 80 - puls, 112 + puls * 2, 40 + puls * 2); kn('opPlaster', bx + 80, by + 60, 140, 80, () => { m.gar = true; m.steg = 3; ljud('mynt'); }); }
      m.tagna.forEach((i, n) => bild(G.opSak(m.saker[i]), x + n * 46, by + 200)); }, m.klar ? 280 : 344);
  },
  // ---------- s7: sjukhus nummer två ----------
  ort(){
    const s = S(), o = s.ort ? 0 : 1, ny = !s.park, kassa = F.parkKassa(), niva = ORTER[o].nivaer[s.park?.niva || 0], bx = (x, w) => Math.round((x + w / 2 - 136) / 2) * 2;
    ruta(L(ORTER[o].namn), 'stjarna', (x, y, w) => { const c = G.ytterVagg(8, 1, o ? 10 + ((s.park?.niva || 0) >> 1) : s.park.niva), by = Math.round(y / 2) * 2;
      C.g.save(); C.g.beginPath(); C.g.rect(x, by - 4, w, 124); C.g.clip(); C.g.fillStyle = o ? '#cfe4f6' : '#a8dcf0'; C.g.fillRect(x, by - 4, w, 124);
      if(o){ C.g.fillStyle = '#a9c4e2'; for(const [mx, mh] of [[0.2, 66], [0.52, 88], [0.84, 60]]) for(let i = 0; i < mh; i += 2){ const b = i * 0.9; C.g.fillStyle = i < 18 + ((i >> 1) & 1) * 4 ? '#ffffff' : i < mh * 0.6 ? '#b4cce6' : '#a2bedd'; C.g.fillRect(Math.round((x + w * mx - b) / 2) * 2, by + 88 - mh + i, Math.round(b) * 2, 2); } }
      C.g.fillStyle = o ? '#f0f8ff' : '#86c04a'; C.g.fillRect(x, by + 88, w, 32); bild(o ? G.snoa(c) : c, bx(x, w), by + 34); C.g.fillStyle = o ? '#f0f8ff' : '#86c04a'; C.g.fillRect(x, by + 104, w, 16);
      if(o){ G.ritFot(C.g, G.fjallgran(1), x + 14, by + 112); G.ritFot(C.g, G.snogubbe(), x + w - 24, by + 114); G.ritFot(C.g, G.skidor(0), x + w - 62, by + 112); } else { G.ritFot(C.g, G.trad(1), x + 14, by + 112); G.ritFot(C.g, G.trad(2), x + w - 24, by + 114); } C.g.restore();
      stycke(ny ? L(['The mountain village needs a hospital! New goals, new illnesses and log walls. Every patient there pays double. Your first hospital keeps earning.', 'Fjällbyn behöver ett sjukhus! Nya mål, nya sjukdomar och timmerväggar. Varje patient där betalar dubbelt. Ditt första sjukhus fortsätter tjäna mynt.']) : L(['Level {0}', 'Nivå {0}'], s.park.niva + 1) + ': ' + L(niva.namn) + '. ' + L(['The hospital you leave keeps earning.', 'Sjukhuset du lämnar fortsätter tjäna mynt.']), x, y + 142, w, { storlek: 14, rad: 18 });
      if(kassa){ ikon('mynt', x, y + 192); text(L(['{0} coins are waiting there', '{0} mynt väntar där'], tal(kassa)), x + 40, y + 214, { storlek: 15, max: w - 44 }); }
      knapp('ortJa', x, y + 240, w, 46, L(['Travel there', 'Res dit']), () => F.bytOrt(), { farg: 'gul' }); knapp('ortNej', x, y + 292, w, 38, L(['Later', 'Senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 396);
  },
  ortKlar(m){
    const s = S(); ruta(L(ORTER[s.ort].namn), 'stjarna', (x, y, w) => { text(F.sjukhusNamn(), x, y + 14, { storlek: 18, farg: FARG.mint, max: w });
      if(m.forsta) stycke(L(['You start small again, with {0} coins and six new levels. Travel back any time under More.', 'Du börjar smått igen, med {0} mynt och sex nya nivåer. Res tillbaka när du vill under Mer.'], tal(s.mynt)), x, y + 44, w, { storlek: 14, rad: 18 });
      else if(m.summa){ ikon('mynt', x, y + 40, 2); text('+' + tal(m.summa), x + 40, y + 62, { storlek: 20 }); stycke(L(['Your staff earned this while you were away.', 'Personalen tjänade det här medan du var borta.']), x, y + 94, w, { storlek: 13, farg: FARG.gra }); }
      else stycke(L(['Everything is just as you left it.', 'Allt är precis som du lämnade det.']), x, y + 44, w, { storlek: 14 });
      knapp('ortOk', x, y + 130, w, 46, L(['Build!', 'Bygg!']), () => stang(), { farg: 'gul', ikon: 'bygg' }); }, 246);
  },
  smittKlar(m){
    ruta(m.klar ? L(['Outbreak stopped!', 'Smittan är stoppad!']) : L(['The outbreak is over', 'Smittdagen är slut']), m.klar ? 'stjarna' : 'sjuk_hosta', (x, y, w) => { if(!m.flog){ m.flog = true; for(let i = 0; i < 8; i++) F.flyg(C.W / 2 + (i - 3.5) * 12, C.H / 2, 'dia', i * 0.07); }
      text(L(['Cured: {0} of {1}', 'Botade: {0} av {1}'], m.n, m.mal), x, y + 20, { storlek: 18 }); matare(x, y + 32, w, 10, m.n / m.mal, m.klar ? 'gron' : 'gul'); ikon('diamant', x, y + 54, 2); text('+' + m.dia, x + 40, y + 76, { storlek: 20 });
      stycke(m.klar ? L(['The whole town is well again. Come back tomorrow!', 'Hela stan är frisk igen. Kom tillbaka i morgon!']) : L(['Train the staff or build more rooms and try again tomorrow.', 'Träna personalen eller bygg fler rum och försök igen i morgon.']), x, y + 108, w, { storlek: 13, farg: FARG.gra, rad: 16 });
      knapp('smittOk', x, y + 142, w, 46, L(['Great!', 'Toppen!']), () => stang(), { farg: 'mint' }); }, 256);
  },
  valkommen(m){
    ruta(L(['Welcome back!', 'Välkommen tillbaka!']), 'kassa', (x, y, w) => {
      stycke(L(['While you were away your staff kept curing patients. This is in the till (it fills for up to {0}):', 'Medan du var borta fortsatte personalen att bota patienter. Det här finns i kassan (den fylls i upp till {0}):'], L(['{0} hours', '{0} timmar'], F.kassaTim())), x, y + 10, w, { storlek: 14 });
      ikon('mynt', x + w / 2 - 70, y + 64, 2); text(tal(m.summa), x + w / 2 - 30, y + 90, { storlek: 26 });
      let yy = y + 112;
      if(m.heli){ stycke(L(['The till was full after {0} hours, so some coins were lost. The Air Ambulance keeps it filling for 24 hours.', 'Kassan var full efter {0} timmar, så en del mynt gick förlorade. Ambulanshelikoptern fyller den i 24 timmar.'], F.kassaTim()), x, yy, w, { storlek: 13, farg: FARG.rod, rad: 16 });
        knapp('valkHeli', x, yy + 40, w, 38, L(['Air Ambulance', 'Ambulanshelikoptern']), () => { oppna('butik', { markera: 'helikopter' }); }, { farg: 'vit', ikon: 'helikopter', storlek: 14 }); yy += 86; }
      knapp('valkTa', x, yy, w / 2 - 4, 46, L(['Collect', 'Hämta']), () => { F.mynt(m.summa, 'borta'); F.spara(); ljud('mynt'); C.modal = null; F.visaRond(); }, { farg: 'mint' });
      knapp('valkDubbel', x + w / 2 + 4, yy, w / 2 - 4, 46, '×2 · 15', () => { if(!F.betalaDia(15)) return; F.mynt(m.summa * 2, 'borta'); F.spara(); F.fest(C.W / 2, C.H / 2); C.modal = null; F.visaRond(); }, { farg: 'gul', ikon: 'diamant' }); }, m.heli ? 320 : 234, { las: true });
  },
  notis(){
    ruta(L(['Stay in the loop?', 'Vill du få en påminnelse?']), 'notis', (x, y, w) => { stycke(L(['I can tell you when the waiting room is full, when the till is full and when your daily gift is ready. Never at night.', 'Spelet kan säga till när väntrummet är fullt, när kassan är full och när dagens gåva väntar. Aldrig på natten.']), x, y + 10, w, { storlek: 14 });
      knapp('notisJa', x, y + 110, w, 46, L(['Yes, remind me', 'Ja, påminn mig']), () => { C.modal = null; P.fragaNotis(); }, { farg: 'mint', ikon: 'notis' });
      knapp('notisNej', x, y + 164, w, 38, L(['No thanks', 'Nej tack']), () => { C.modal = null; P.nejNotis(); }, { farg: 'vit', storlek: 13 }); }, 290, { las: true });
  },
};
// s3: nästa bästa sak att göra. Personal som saknas, längsta kön, ett rum som inte är byggt, annars målet.
function forslag(stor){
  const s = S(), tom = s.rum.find((r) => RUM[r.typ].roll && !personalI(s, r) && rumKlart(r)); if(tom) return { text: L(['{0} has no staff.', '{0} saknar personal.'], L(RUM[tom.typ].namn)), knapp: L(['Open the room', 'Öppna rummet']), fn: () => oppna('rum', { id: tom.id }) };
  const kr = stor && stor[1] >= 3 && s.rum.find((r) => r.typ === stor[0]); if(kr) return { text: L(['Make {0} faster. The queue was {1} patients long.', 'Gör {0} snabbare. Kön var {1} patienter lång.'], L(RUM[kr.typ].namn), stor[1]), knapp: L(['Show how', 'Visa hur']), fn: () => oppna('ko', { rum: kr.id }) };
  const ny = RUMORDNING.find((t) => rumNiva(t) <= s.niva && !s.rum.some((r) => r.typ === t)); if(ny) return { text: L(['Build: {0}', 'Bygg: {0}'], L(RUM[ny].namn)), knapp: L(['Build', 'Bygg']), fn: () => oppna('bygg') };
  const mm = NIVAER[s.niva].mal.find((q) => { const [a, b] = F.malVarde(q); return a < b; }); return { text: mm ? F.malText(mm) : L(['All goals done. Open the next level!', 'Alla mål klara. Öppna nästa nivå!']), knapp: L(['Show the goals', 'Visa målen']), fn: () => oppna('mal') };
}
function utbygg(r, pris){
  const s = S(), ny = r.steg + 1, [b0, h0] = RUM[r.typ].storlek[r.steg], [b1, h1] = RUM[r.typ].storlek[ny];
  // prova att växa åt höger/nedåt, vänster, uppåt eller båda – rummets saker står kvar där de är
  const forsok = [[r.x, r.y], [r.x - (b1 - b0), r.y], [r.x, r.y - (h1 - h0)], [r.x - (b1 - b0), r.y - (h1 - h0)]];
  const ok = forsok.find(([x, y]) => kanRum(s, r.typ, x, y, ny, r.id) && sakerIRum(s, r).every((q) => { const d = SAKER[q.sak]; return q.x >= x && q.y > y && q.x + d.b <= x + b1 && q.y + d.h <= y + h1; }) && !sakerIRum(s, r).some((q) => { const nyR = rekt({ ...r, x, y, steg: ny }); const d = SAKER[q.sak]; return nyR.dorr.x >= q.x && nyR.dorr.x < q.x + d.b && nyR.dorr.y >= q.y && nyR.dorr.y < q.y + d.h; }));
  if(!ok){ ljud('nej'); toast(L(['No space around the room. Move it first.', 'Ingen plats runt rummet. Flytta det först.']), 'flytta'); return; }
  if(!F.betala(pris)) return;
  r.x = ok[0]; r.y = ok[1]; r.steg = ny; bygg(s); placeraPersonal(s); F.spara(); ljud('bygg'); toast(L(['{0} is bigger now!', '{0} är större nu!'], L(RUM[r.typ].namn)), 'utbygg');
}
function kopTurbo(){ const s = S(); if(F.gratisTurbo()){ s.gratisTurbo = true; P.h('turbo_gratis'); } else if(!F.betalaDia(TURBO.dia)) return; s.turboTill = Math.max(Date.now(), s.turboTill) + TURBO.min * 60e3; F.spara(); toast(L(['Turbo on!', 'Turbo på!']), 'turbo'); }
void hjartan; void radbryt; void V;
