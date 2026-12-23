// Hospital Tycoon: Pixel Clinic – huvudfilen: ritytan, kameran, världen, journaltavlan, brickan, placeringen, guiden,
// sparningen och kopplingarna till telefonen. Menyerna ritas i menyer.js, världens logik finns i varld.js.
//   ?lang=de  ?notch=1 (simulerar iPhone-notch)  ?testkop=1  ?testnotis=1  ?ny=1 (börja om)
import { L, LANG } from './i18n.js';
import * as G from './grafik.js';
import { NIVAER, ORTER, valjOrt, RUM, SAKER, SJUK, KOP, RUTA, GAVOR, TEMAN, KASSA_TIM, KASSA_TIM_HELI, kassaMin, klarDia, rumNiva, RUMORDNING, NAMN, SMITT, BOKRADER, bokRad, PRYDNADER } from './data.js';
import { V, EX, UTE, nyttSpel, bygg, friaPersonalen, rekt, rumKlart, steg, nyT, nyPatient, hjartan, kanRum, kanSak, platsForRum, platsForSak, nyttRum,
  placeraPersonal, rimligTakt, arJul, lakarna, anstall, cellPx, dagStr, personalI, stationer } from './varld.js';
import { C, FARG, kn, traff, text, bredd, radbryt, stycke, ikon, bild, panel, rundKnapp, knapp, matare, toast, ritaToast, tal, tid } from './ui.js';
import * as M from './menyer.js';
import { ljudStart, ljud, musik } from './ljud.js';
import * as P from './plattform.js';
import { ordna, flyttaDit } from './plan.js';

const KEY = 'pixelclinic.spel';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('spel'), g = cv.getContext('2d');
C.g = g; C.ljud = (n) => ljud(n);

// ---------- spara och ladda ----------
let S, befintlig = false;
try { const r = Q.has('ny') ? null : localStorage.getItem(KEY); if(r){ S = Object.assign(nyttSpel(), JSON.parse(r)); befintlig = true; } } catch { /* ok */ }
if(!S) S = nyttSpel();
valjOrt(S.ort | 0);
// Sparfiler före 1.1.1: kassan räknades in i farten, så S.takt kunde bli hur stor som helst. Mynten behålls, farten rättas.
let gammalKassa = false;
if(befintlig && !S.bal){ gammalKassa = true; if(S.kop.helikopter || S.kop.helasjukhuset) S.heliForr = true; S.gamlaMal = { [S.ort | 0]: S.niva, ...(S.park ? { [S.ort ? 0 : 1]: S.park.niva } : {}) }; }
S.bal = 1;
for(const o of [S, S.tot, S.nivaStat, S.park, S.park?.nivaStat]) if(o && !Number.isFinite(o.mynt)) o.mynt = 1e300;   // för stort för sparfilen blev null
S.takt = rimligTakt(S.takt, S, S.ort | 0, S.kop); if(S.park) S.park.takt = rimligTakt(S.park.takt, S.park, S.ort ? 0 : 1, S.kop);
for(const u of S.dag?.uppdrag || []) if(u.typ === 'tjana' && !(u.n <= S.takt * 20 + 150)) u.n = Math.max(150, Math.round(S.takt * 10 / 50) * 50);   // dagens uppdrag räknades på den felaktiga farten
const T = nyT();
C.S = S; C.T = T;
export function spara(){ S.sistSedd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* fullt */ } }
friaPersonalen(S); placeraPersonal(S); T.forsta = true;

// ---------- storlek och notch ----------
function storlekar(){
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  C.W = window.innerWidth; C.H = window.innerHeight; C.dpr = dpr;
  cv.width = Math.round(C.W * dpr); cv.height = Math.round(C.H * dpr); cv.style.width = C.W + 'px'; cv.style.height = C.H + 'px';
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(pr);
  const cs = getComputedStyle(pr); C.st = parseFloat(cs.paddingTop) || 0; C.sb = parseFloat(cs.paddingBottom) || 0; pr.remove();
  if(Q.has('notch')){ C.st = 47; C.sb = 34; }
  klampa();
}
window.addEventListener('resize', storlekar);

// ---------- kameran ----------
const cam = { x: 0, y: 0 };
const vy = () => ({ top: C.st + 128, bot: C.H - C.sb - 92 });
function granser(){ return { x0: -76, x1: V.FB * RUTA + (S.kop.helikopter || S.kop.helasjukhuset ? 156 : 76), y0: -112, y1: (V.FH + UTE) * RUTA + 8 }; }
function klampa(){
  const b = granser(), v = vy(), vw = C.W, vh = v.bot - v.top;
  if(b.x1 - b.x0 <= vw) cam.x = (b.x0 + b.x1) / 2 - vw / 2; else cam.x = Math.max(b.x0, Math.min(b.x1 - vw, cam.x));
  if(b.y1 - b.y0 <= vh) cam.y = (b.y0 + b.y1) / 2 - vh / 2 - v.top; else cam.y = Math.max(b.y0 - v.top, Math.min(b.y1 - v.bot, cam.y));
}
function centrera(){ const v = vy(); cam.x = V.FB * RUTA / 2 - C.W / 2; cam.y = (V.FH + UTE) * RUTA + 8 - v.bot; klampa(); }
const sx = (wx) => Math.round((wx - cam.x) / 2) * 2, sy = (wy) => Math.round((wy - cam.y) / 2) * 2;
const varldX = (x) => x + cam.x, varldY = (y) => y + cam.y;

// ---------- spelets händelser ----------
function dagen(){
  const d = dagStr();
  if(S.dag?.datum === d) return;
  if(!S.speldagar.includes(d)) S.speldagar = [...S.speldagar.slice(-60), d];
  const n = S.niva, kand = [
    { typ: 'bota', n: 6 + n * 3, dia: 6 },
    { typ: 'tjana', n: Math.max(150, Math.round((S.takt || 15) * 10 / 50) * 50), dia: 8 },
    { typ: 'saker', n: 2, dia: 5 },
  ];
  const kanSjuk = Object.keys(SJUK).filter((k) => !SJUK[k].sallsynt && !SJUK[k].akut && (!SJUK[k].jul || arJul()) && SJUK[k].niva <= n && SJUK[k].vag.every((t) => S.rum.some((r) => r.typ === t)) && k !== 'forkyld');
  if(kanSjuk.length) kand[2] = { typ: 'sjuk', sjuk: kanSjuk[Math.floor(Math.random() * kanSjuk.length)], n: 2, dia: 7 };
  if(S.rum.some((r) => r.typ === 'akut') && S.rum.some((r) => r.typ === 'ambulans')) kand.push({ typ: 'akut', n: 1, dia: 10 });
  S.dag = { datum: d, uppdrag: kand.slice(0, 3).map((u) => ({ ...u, tagen: false })), st: { bota: 0, mynt: 0, saker: 0, sjuk: {}, akut: 0 }, inkomst: 0 };
}
export function uppdragVarde(u){ const st = S.dag.st; return u.typ === 'bota' ? st.bota : u.typ === 'tjana' ? st.mynt : u.typ === 'saker' ? st.saker : u.typ === 'sjuk' ? (st.sjuk[u.sjuk] || 0) : st.akut; }
export const uppdragKlart = () => S.dag.uppdrag.filter((u) => !u.tagen && uppdragVarde(u) >= u.n).length;
export const gavaKlar = () => S.gava.senast !== dagStr();

const botaMal = (m) => m.forr && S.gamlaMal?.[S.ort | 0] === S.niva ? m.forr : m.n;
export function malVarde(m){
  switch(m.typ){
    case 'bota': return [S.nivaStat.bota, botaMal(m)];
    case 'rum': return [S.rum.some((r) => r.typ === m.rum && rumKlart(r)) ? 1 : 0, 1];
    case 'nojd': return [hjartan(S), m.n];
    case 'saker': return [S.saker.length, m.n];
    case 'sjuk': return [S.nivaStat.sjuk[m.sjuk] ? 1 : 0, 1];
    case 'mynt': return [S.nivaStat.mynt, m.n];
    case 'personal': return [S.personal.length, m.n];
    case 'akut': return [S.nivaStat.akut, m.n];
  }
  return [0, 1];
}
export function malText(m){
  switch(m.typ){
    case 'bota': return L(['Cure {0} patients', 'Bota {0} patienter'], botaMal(m));
    case 'rum': return L(['Build: {0}', 'Bygg: {0}'], L(RUM[m.rum].namn));
    case 'nojd': return L(['Reach {0} % happiness', 'Nå {0} % nöjdhet'], m.n);
    case 'saker': return L(['Place {0} items', 'Ställ ut {0} saker'], m.n);
    case 'sjuk': return L(['Cure: {0}', 'Bota: {0}'], L(SJUK[m.sjuk].namn));
    case 'mynt': return L(['Earn {0} coins', 'Tjäna {0} mynt'], tal(m.n));
    case 'personal': return L(['Have {0} staff', 'Ha {0} anställda'], m.n);
    case 'akut': return L(['Handle {0} emergencies', 'Klara {0} akutfall'], m.n);
  }
  return '';
}
export const malKlara = () => S.niva < 10 ? NIVAER[S.niva].mal.filter((m) => { const [a, b] = malVarde(m); return a >= b; }).length : 3;
export const nivaKlar = () => S.niva < NIVAER.length - 1 && malKlara() >= 3;
export const personalTak = () => NIVAER[S.niva].personal + (S.kop.startpaket || S.kop.helasjukhuset ? 1 : 0);
export const sjukhusNamn = () => L(NIVAER[S.niva].namn);

// ---------- s7: sjukhus nummer två ----------
// Fälten i PARK hör till ett sjukhus. Resten av S (diamanter, köp, journal, läkare, teman) delas. S.park = det andra sjukhuset.
const PARK = ['niva', 'rum', 'saker', 'personal', 'nivaStat', 'hjartan', 'takt', 'mynt'];
export const rang = () => (S.ort || S.park) ? 10 + (S.ort ? S.niva : S.park.niva) + 1 : S.niva + 1;   // nivån kompisarna ser: den sjunker aldrig
export const parkKassa = () => { const p = S.park; return p ? Math.round((p.takt || 0) * kassan(Math.max(0, Date.now() - p.t) / 60e3)) : 0; };
function fjallTick(){ if(S.fjall || S.ort || S.niva < 9 || !S.guide.klar || C.modal || C.plac || T.vaxt || T.smitt || malKlara() < 3) return; S.fjall = true; ljud('niva'); fest(C.W / 2, C.H * 0.4); P.h('fjall_oppnat', {}); M.oppna('ort', {}); spara(); }
export function bytOrt(){
  if(!S.fjall || T.vaxt) return; const forsta = !S.park, nu = { t: Date.now() }, summa = parkKassa(); for(const k of PARK) nu[k] = S[k];
  const o = S.ort ? 0 : 1; valjOrt(o); const ny = S.park || nyttSpel(o); for(const k of PARK) S[k] = ny[k]; S.park = nu; S.ort = o; S.stet = -1;
  Object.assign(T, { pat: [], fx: [], flackar: [], amb: null, smitt: null, prov: null, ko: {}, myntMinut: 0, spawn: 2, ambTid: 60 }); T.upp.clear(); T.pers.clear();
  C.modal = null; C.plac = null; dekorFor = ''; bygg(S); friaPersonalen(S); placeraPersonal(S); centrera(); if(summa > 0) S.mynt += summa;
  ljud('niva'); musik(musikNamn()); window.balans8?.niva(rang()); P.h('sjukhus_byte', { ort: o, forsta: forsta ? 1 : 0 }); M.oppna('ortKlar', { forsta, summa }); if(forsta) fest(C.W / 2, C.H * 0.4); spara(); P.tillServern();
}

// Nästa nivå: golvet växer uppåt och åt höger, allt flyttas ner lika många rader så att entrén står kvar
// a6: spelaren ser väggarna flytta sig steg för steg, sedan stjärnan och rutan
function vaxer(){ const a = T.vaxt; if(!a) return null; const n = Math.max(a.dh, a.db), k = Math.max(0, Math.min(n, Math.floor((a.t - 0.35) / 0.3) + 1)); return { fb: V.FB - Math.max(0, a.db - k), y0: Math.max(0, a.dh - k), k, n }; }
function vaxtTick(dt){
  const a = T.vaxt; if(!a) return; a.t += dt; const v = vaxer();
  if(v.k !== a.k){ a.k = v.k; ljud('bygg'); for(let x = 1; x < v.fb; x += 2) fx({ typ: 'puff', x: x * RUTA, y: v.y0 * RUTA + 10, liv: 0.7 }); for(let y = v.y0 + 1; y < V.FH; y += 2) fx({ typ: 'puff', x: v.fb * RUTA, y: y * RUTA, liv: 0.7 }); }
  const slut = 0.35 + v.n * 0.3;
  if(a.t > slut && !a.stjarna){ a.stjarna = true; ljud('niva'); fest(C.W / 2, C.H * 0.42); }
  if(a.t > slut + 1.1){ T.vaxt = null; C.modal = null; M.oppna('nyNiva'); }
}
export function nastaNiva(tvinga){
  if(S.niva >= NIVAER.length - 1 || (tvinga !== true && !nivaKlar())) return;
  const [fb0, fh0] = NIVAER[S.niva].golv; S.niva++; S.dag.nytt = true; const [fb1, fh1] = NIVAER[S.niva].golv, dy = fh1 - fh0;
  for(const r of S.rum) r.y += dy; for(const s of S.saker) s.y += dy;
  const st0 = S.nivaStat; S.nivaStat = { bota: 0, mynt: 0, akut: 0, sjuk: {} };
  T.pat = []; T.upp.clear(); T.flackar = []; T.amb = null;
  for(const e of T.pers.values()){ e.cy += dy; e.vag = []; Object.assign(e, cellPx(e.cx, e.cy)); }
  bygg(S); placeraPersonal(S); centrera();
  P.h('niva_upp', { niva: S.niva + 1, minuter: Math.round((st0.tid || 0) / 60), arga: st0.arg || 0 });   // p3: speltid och arga på nivån som klarades
  if(tvinga === true){ ljud('niva'); M.oppna('nyNiva'); fest(C.W / 2, C.H / 2); } else { C.modal = null; C.plac = null; T.vaxt = { t: 0, db: fb1 - fb0, dh: dy, k: 0 }; T.spawn = 4; }
  window.balans8?.niva(rang()); P.gladtOgonblick('niva', S.speldagar.length);
  musik(musikNamn()); spara(); P.tillServern();
}
const musikNamn = () => 'spel' + (1 + Math.floor(S.niva / (S.ort ? 2 : 4)));

export function mynt(n, kalla){ S.mynt = Math.min(1e300, S.mynt + n); if(n > 0 && kalla !== 'kop'){ S.tot.mynt += n; S.nivaStat.mynt += n; S.dag.st.mynt += n; S.dag.inkomst += n; if(kalla !== 'borta') T.myntMinut = (T.myntMinut || 0) + n; } }   // 'borta' = kassan: räknas i målen men aldrig i farten (S.takt), annars växer nästa kassa av den förra
export function betala(n){ if(S.mynt < n){ ljud('nej'); const saknas = Math.ceil(n - S.mynt);
    if(S.guide.klar && !T.bristVisad){ T.bristVisad = true; P.h('pengar_racker_inte', { saknas }); M.oppna('brist', { saknas }); }
    else toast(L(['Not enough coins', 'Inte tillräckligt med mynt']), 'mynt');
    return false; } S.mynt -= n; ljud('mynt'); return true; }
export function betalaDia(n){ if(S.dia < n){ window.balans8?.valutaSlut(); ljud('nej'); M.oppna('butik', { flik: 'dia' }); return false; } S.dia -= n; ljud('mynt'); return true; }
export const salj = () => { if(T.salj) return false; return T.salj = true; };   // högst ett erbjudande som visar sig självt per besök
const fx = (o) => T.fx.push({ t: 0, ...o });
export function fest(x, y){ for(let i = 0; i < 40; i++) T.fx.push({ typ: 'konf', skarm: true, x, y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 380 - 80, i, t: 0, liv: 2.2 }); }

// s8: botade den här veckan (Game Centers topplista). Skickas en gång i minuten och när appen läggs undan.
export const toppen = () => { const v = P.gcVecka(); if(!S.topp || S.topp.v !== v) S.topp = { v, n: 0 }; return S.topp; };
let gcTid = 20; const gcTick = (dt) => { if((gcTid -= dt) > 0 || !S.guide.klar) return; gcTid = 60; P.gcSkicka(toppen().n); };
// s3: vad som hände under passet. Visas i «Dagens rond» nästa gång spelaren kommer tillbaka
const passet = () => S.pass || (S.pass = { bota: 0, arg: 0, ko: {} });
// s2: en full rad i journalen (alla tre botade minst tre gånger) ger en prydnad till väntrummet
function kollaBok(){ for(let i = 0; i < BOKRADER; i++){ if(S.bokRader.includes(i) || !bokRad(i).every((k) => (S.bok[k] || 0) >= 3)) continue; S.bokRader.push(i); ljud('gava'); P.h('bokrad_klar', { rad: i + 1 }); const sak = PRYDNADER[i % PRYDNADER.length];
    toast(L(['A full row in the casebook! You got: {0}. Place it in the waiting room.', 'En full rad i journalen! Du fick: {0}. Ställ den i väntrummet.'], L(SAKER[sak].namn)), 'bok'); } }
export const prydKvar = (sak) => S.bokRader.filter((i) => PRYDNADER[i % PRYDNADER.length] === sak).length - S.saker.filter((s) => s.sak === sak).length;
// s4: stora smittdagen, en gång om dagen: tre minuter med dubbelt så många patienter
export const smittKan = () => S.guide.klar && S.niva >= 1 && !T.smitt && S.smitt !== dagStr();
export function smittStart(){ S.smitt = dagStr(); T.smitt = { t: SMITT.sek, n: 0, mal: SMITT.mal(S.niva) }; T.spawn = 0.2; C.modal = null; ljud('ambulans'); P.h('smittdag_start', { niva: S.niva + 1 }); spara(); }
function smittTick(dt){ const m = T.smitt; if(!m) return; if(!C.modal?.paus) m.t -= dt; if(m.t > 0 && m.n < m.mal) return;
  if(C.modal || C.plac || T.vaxt) return;   // resultatet väntar tills spelaren har stängt det som är öppet
  const klar = m.n >= m.mal, dia = klar ? SMITT.dia : SMITT.trost; T.smitt = null; S.dia += dia; P.h('smittdag_slut', { klar: klar ? 1 : 0, botade: m.n }); ljud(klar ? 'niva' : 'gava'); if(klar) fest(C.W / 2, C.H / 2); M.oppna('smittKlar', { klar, n: m.n, mal: m.mal, dia }); spara(); }
// s6: operera själv. En patient i operationssalen eller akuten, högst en gång var 75:e sekund. Missar man går allt som vanligt.
function operaKan(){ if(!S.guide.klar || C.plac || T.prov || T.vaxt || (T.operaTid || 0) > 0) return null;
  for(const p of T.pat){ if(p.lage !== 'beh' || p.opereras || p.bonus || p.t > 4) continue; const s = V.slots.find((q) => q.key === p.slot), r = s && S.rum.find((q) => q.id === s.rum); if(r && (r.typ === 'operation' || r.typ === 'akut') && personalI(S, r)) return { p, rum: r }; } return null; }
function operaStart(p){ p.opereras = true; ljud('oppna'); const l = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 3); M.oppna('opera', { p, saker: l, tagna: [], steg: 0, sydda: 0, tid: 15, gar: false }); P.h('opera_start', {}); }
export function operaKlar(m){ T.operaTid = 75; const p = m.p, st = m.tid > 8 ? 3 : m.tid > 4 ? 2 : 1; p.opereras = false; p.bonus = 1 + st * 0.25; p.nojd = 100; p.t = 1e6; ljud('niva'); fest(C.W / 2, C.H / 2); P.h('opera_klar', { stjarnor: st }); return st; }
function operaTick(dt){ if(T.operaTid > 0) T.operaTid -= dt; if(C.modal?.typ === 'opera') return; for(const p of T.pat) if(p.opereras){ p.opereras = false; p.bonus = 1; T.operaTid = 30; } }
// a8: glimt på en sak, och en anställd som hoppar till
export function glimtSak(sak){ const d = SAKER[sak.sak]; for(let i = 0; i < 3; i++) fx({ typ: 'glimt', x: (sak.x + d.b * (0.2 + i * 0.3)) * RUTA, y: (sak.y + d.h * 0.5) * RUTA - 14 + (i & 1) * 14, t: -i * 0.14, liv: 0.6 }); }
export function hoppa(p){ const e = T.pers.get(p.id); if(!e) return; e.hopp = 0.7; for(let i = 0; i < 3; i++) fx({ typ: 'glimt', x: e.x - 18 + i * 18, y: e.y - 62 + (i & 1) * 10, t: -i * 0.12, liv: 0.6 }); }
const krokar = {
  botad(p, n, nojd){
    mynt(n); S.hjartan = [...S.hjartan.slice(-29), nojd]; S.tot.bota++; S.nivaStat.bota++; S.dag.st.bota++;
    S.nivaStat.sjuk[p.sjuk] = (S.nivaStat.sjuk[p.sjuk] || 0) + 1; S.dag.st.sjuk[p.sjuk] = (S.dag.st.sjuk[p.sjuk] || 0) + 1;
    const ny = !S.bok[p.sjuk]; if(ny) S.dag.nytt = true; S.bok[p.sjuk] = (S.bok[p.sjuk] || 0) + 1;
    if(p.akut){ S.nivaStat.akut++; S.tot.akut++; S.dag.st.akut++; if(p.akutTid > 0){ S.dia += 2; fx({ typ: 'dia', x: p.x, y: p.y - 60, v: 2 }); } P.h('akut_klar'); }
    fx({ typ: 'mynt', x: p.x, y: p.y - 50, v: n }); fx({ typ: 'hjarta', x: p.x + 14, y: p.y - 40, v: nojd, liv: 1.2 });
    flyg(p.x - cam.x, p.y - 50 - cam.y, 'mynt', 0.15);
    ljud(p.sjuk === 'vantar' ? 'hjarta' : 'mynt');
    if(!S.forstaVinst){ S.forstaVinst = true; P.h('forsta_vinst'); }
    if(ny){ const d = SJUK[p.sjuk]; if(d.sallsynt){ S.dia += 15; S.sallsynt.kommit = true; M.oppna('bokKort', { sjuk: p.sjuk }); P.gladtOgonblick('sallsynt', S.speldagar.length); }
      else if(S.guide.klar) toast(L(['New in the casebook: {0}', 'Nytt i journalboken: {0}'], L(d.namn)), 'bok'); }
    if(p.guide) T.guideBotad = true;
    passet().bota++; toppen().n++; if(T.smitt) T.smitt.n++; kollaBok();
  },
  lamnar(p, varfor){ S.hjartan = [...S.hjartan.slice(-29), varfor === 'arg' ? 0 : 20];
    if(varfor === 'arg'){ const t = p.plan[p.i], a = S.dag.arg || (S.dag.arg = { n: 0, rum: {} }); a.n++; a.rum[t] = (a.rum[t] || 0) + 1; passet().arg++; S.nivaStat.arg = (S.nivaStat.arg || 0) + 1; p.bubbla = 'rum_' + t; p.bubblaT = 3.5; p.argFor = t; } },   // m5: bubblan visar rummet de väntade på
  hint(typ, rumTyp){ if(T.hintTid > 0 || !S.guide.klar) return; T.hintTid = 12;
    if(typ === 'saknar'){ const n = rumNiva(rumTyp); toast(n > S.niva ? L(['A patient needed a {0}. It opens at level {1}.', 'En patient behövde {0}. Det öppnar på nivå {1}.'], L(RUM[rumTyp].namn).toLowerCase(), n + 1) : L(['A patient needed a {0}. Build one!', 'En patient behövde {0}. Bygg ett!'], L(RUM[rumTyp].namn).toLowerCase()), 'rum_' + rumTyp); }
    else toast(L(['{0} needs staff. Hire in Staff.', '{0} saknar personal. Anställ under Personal.'], L(RUM[rumTyp].namn)), 'personal'); },
  fx(typ){ if(typ === 'sallsynt' && S.guide.klar) toast(L(['A rare patient is on the way!', 'En sällsynt patient är på väg!']), 'bok'); },
  ljud(n){ ljud(n); },
};

// ---------- placeringsläget ----------
// C.plac = { typ: 'rum'|'sak', rumTyp|sak, x, y, steg, rum (för sak), flytta (id), pris }
export function borjaBygga(rumTyp){
  const steg0 = 0; const pl = platsForRum(S, rumTyp, steg0, { x: (cam.x + C.W / 2) / RUTA, y: (cam.y + (vy().top + vy().bot) / 2) / RUTA });
  if(!pl){ P.h('inget_golv', { rum: rumTyp, niva: S.niva + 1 }); ljud('nej'); M.oppna('ordna', { rumTyp }); return; }
  C.plac = { typ: 'rum', rumTyp, x: pl.x, y: pl.y, steg: steg0, pris: RUM[rumTyp].pris }; C.modal = null; synligt(pl.x, pl.y, RUM[rumTyp].storlek[0]);
}
// u3: får rummet plats just nu? Räknas bara om när golvet har ändrats.
let platsNyckel = '', platsSvar = new Map();
export function farPlats(rumTyp){
  const k = V.FB + 'x' + V.FH + S.rum.map((r) => r.id + ',' + r.x + ',' + r.y + ',' + r.steg).join(';'); if(k !== platsNyckel){ platsNyckel = k; platsSvar = new Map(); }
  if(!platsSvar.has(rumTyp)) platsSvar.set(rumTyp, !!platsForRum(S, rumTyp, 0)); return platsSvar.get(rumTyp);
}
// Ritar om planen så att rummet får plats och lägger det i placeringsläget. ✗ lägger tillbaka alla rum.
export function ordnaGolvet(rumTyp){
  const o = ordna(S, rumTyp); if(!o){ ljud('nej'); toast(L(['Even a new plan has no room for it. Demolish a room or reach the next level.', 'Det får inte plats ens med en ny plan. Riv ett rum eller nå nästa nivå.']), 'bygg'); C.modal = null; return false; }
  const fore = flyttaDit(S, T, o.flytt); C.modal = null; C.plac = { typ: 'rum', rumTyp, x: o.x, y: o.y, steg: 0, pris: RUM[rumTyp].pris, fore }; synligt(o.x, o.y, RUM[rumTyp].storlek[0]);
  for(const [id] of o.flytt){ const r = S.rum.find((q) => q.id === id), R = rekt(r); fx({ typ: 'puff', x: (R.x + R.b / 2) * RUTA, y: (R.y + R.h) * RUTA }); }
  ljud('bygg'); P.h('golvet_ordnat', { rum: rumTyp, flyttade: o.flytt.length }); return true;
}
function placAvbryt(){ ljud('stang'); const f = C.plac?.fore; C.plac = null; if(f?.length) flyttaDit(S, T, f); }
export function flyttaRum(r){ C.plac = { typ: 'rum', rumTyp: r.typ, x: r.x, y: r.y, steg: r.steg, flytta: r.id, pris: 0 }; C.modal = null; }
export function borjaSak(r, sak, flytta = null){
  const pl = flytta ? { x: flytta.x, y: flytta.y } : platsForSak(S, r, sak);
  if(!pl){ toast(L(['The room is full. Make it bigger!', 'Rummet är fullt. Bygg ut det!']), 'utbygg'); ljud('nej'); return; }
  C.plac = { typ: 'sak', sak, rum: r.id, x: pl.x, y: pl.y, flytta: flytta ? flytta.id : null, pris: flytta ? 0 : SAKER[sak].pris, tier: flytta ? flytta.tier : 0 }; C.modal = null;
  synligt(pl.x, pl.y, [SAKER[sak].b, SAKER[sak].h]);
}
function synligt(x, y, [b, h]){ const v = vy(), mx = (x + b / 2) * RUTA, my = (y + h / 2) * RUTA; if(mx - cam.x < 40 || mx - cam.x > C.W - 40 || my - cam.y < v.top + 40 || my - cam.y > v.bot - 40){ cam.x = mx - C.W / 2; cam.y = my - (v.top + v.bot) / 2; klampa(); } }
function placOk(){
  const p = C.plac; if(!p) return;
  if(p.typ === 'rum'){
    if(!kanRum(S, p.rumTyp, p.x, p.y, p.steg, p.flytta)){ ljud('nej'); return; }
    if(p.flytta){ const r = S.rum.find((r) => r.id === p.flytta); const dx = p.x - r.x, dy = p.y - r.y; r.x = p.x; r.y = p.y; for(const s of S.saker) if(s.rum === r.id){ s.x += dx; s.y += dy; } }
    else { if(!betala(p.pris)) return; const def = RUM[p.rumTyp]; const r = nyttRum(S, p.rumTyp, p.x, p.y, 0, def.byggtid ? Date.now() + def.byggtid * 1000 : 0);
      bygg(S); const st = def.station[0]; if(st){ const pl = platsForSak(S, r, st); if(pl) S.saker.push({ id: S.nid++, sak: st, rum: r.id, x: pl.x, y: pl.y, tier: 0 }); }
      placeraPersonal(S); P.h('rum_byggt', { rum: p.rumTyp }); if(T.guide5) T.guideByggt = r.id;
      if(def.roll && !personalI(S, r) && S.guide.klar) toast(L(['{0} needs a {1}. Hire one in Staff.', '{0} behöver en {1}. Anställ under Personal.'], L(def.namn), L(['staff member', 'anställd']).toLowerCase()), 'personal'); }
    ljud('bygg'); fx({ typ: 'puff', x: (p.x + RUM[p.rumTyp].storlek[p.steg][0] / 2) * RUTA, y: (p.y + RUM[p.rumTyp].storlek[p.steg][1]) * RUTA });
  } else {
    const r = S.rum.find((r) => r.id === p.rum); if(!r || !kanSak(S, r, p.sak, p.x, p.y, p.flytta)){ ljud('nej'); return; }
    if(p.flytta){ const s = S.saker.find((s) => s.id === p.flytta); s.x = p.x; s.y = p.y; }
    else { if(!betala(p.pris)) return; S.saker.push({ id: S.nid++, sak: p.sak, rum: r.id, x: p.x, y: p.y, tier: 0 }); S.dag.st.saker++; T.guideSak = true; }
    ljud('bygg'); fx({ typ: 'puff', x: (p.x + SAKER[p.sak].b / 2) * RUTA, y: (p.y + SAKER[p.sak].h) * RUTA });
    const fler = !p.flytta && S.guide.klar ? { rum: r.id, sak: p.sak } : null;
    C.plac = null; bygg(S); placeraPersonal(S); spara();
    // u5: nästa stol ligger klar att ställa ut direkt
    if(fler && S.mynt >= SAKER[fler.sak].pris && SAKER[fler.sak].platser && platsForSak(S, r, fler.sak)){ borjaSak(r, fler.sak); C.plac.fler = true; }
    return;
  }
  C.plac = null; bygg(S); placeraPersonal(S); spara();
}
function placGiltig(){ const p = C.plac; if(!p) return false; return p.typ === 'rum' ? kanRum(S, p.rumTyp, p.x, p.y, p.steg, p.flytta) : kanSak(S, p.rum, p.sak, p.x, p.y, p.flytta); }
function placStorlek(){ const p = C.plac; return p.typ === 'rum' ? RUM[p.rumTyp].storlek[p.steg] : [SAKER[p.sak].b, SAKER[p.sak].h]; }

// ---------- guiden (spelaren gör varje steg) ----------
// steg 0 välkommen · 1 väck receptionisten · 2 läkaren · 3 väntrummet → ställ ut en stol · 4 bygg ett apotek · 5 målen
const GS = { VALKOMMEN: 0, RECEPTION: 1, LAKARE: 2, STOL: 3, BYGG: 4, MAL: 5, GAVA: 6 };
export function guideStart(fran = 0){
  S.guide = { steg: fran, klar: false }; T.guideSpawnStopp = true;
  if(fran >= GS.STOL){ T.guideSpawnStopp = false; }
  C.modal = null; C.plac = null;
}
function guideAvsluta(hoppa = false){
  S.guide.klar = true; T.guideSpawnStopp = false; T.guideVantaLakare = false; T.guide5 = false;
  for(const e of T.pers.values()) e.sover = false;
  if(!S.introKlar){ S.introKlar = true; P.h('intro_klar', { hoppade: hoppa ? 1 : 0 }); }
  spara();
  if(P.kanFraga()) setTimeout(() => { if(!C.modal) M.oppna('notis'); }, hoppa ? 400 : 900);
}
export function guideHoppa(){ ljud('klick'); guideAvsluta(true); }
export function guideNasta(){ ljud('klick'); guideSteg(S.guide.steg + 1); }
function guideSteg(n){
  S.guide.steg = n; T.guideSak = false; T.guideByggt = null; P.h('guide_steg_' + n);
  const rec = S.rum.find((r) => r.typ === 'reception'), recP = rec && personalI(S, rec);
  if(n === GS.RECEPTION){
    if(!recP){ return guideSteg(GS.STOL); }
    T.guideSpawnStopp = true; const e = T.pers.get(recP.id); if(e) e.sover = true;
    nyPatient(S, T, 'forkyld', { guide: true, start: [0, V.FH] });
  }
  if(n === GS.LAKARE){ T.guideVantaLakare = true; T.guideBotad = false; }
  if(n === GS.STOL){ T.guideSpawnStopp = false; if(!S.rum.some((r) => r.typ === 'vantrum')) return guideSteg(GS.BYGG); if(S.mynt < SAKER.stol.pris) S.mynt = SAKER.stol.pris; }
  if(n === GS.BYGG){ const typ = guideRumTyp(); if(!typ) return guideSteg(GS.MAL); T.guide5 = typ; if(S.mynt < RUM[typ].pris) S.mynt = RUM[typ].pris; }
  if(n === GS.GAVA && !gavaKlar()) return guideAvsluta();
  if(n > GS.GAVA) return guideAvsluta();
  spara();
}
function guideRumTyp(){ if(!S.rum.some((r) => r.typ === 'apotek')) return 'apotek'; return RUMORDNING.find((t) => rumNiva(t) <= S.niva && !S.rum.some((r) => r.typ === t)) || null; }
// Vad guiden pekar på just nu: { id: RegExp för tryckytan som får tryckas, text, nasta: bool }
function guideMal(){
  if(S.guide.klar) return null;
  const n = S.guide.steg;
  // Välkomsten står i receptionssteget, så guiden har 6 steg (appstore.md: 3–6)
  const valk = () => L(['Welcome to {0}! You have taken over the little clinic on the corner. Grow it through 10 levels into the town hospital.', 'Välkommen till {0}! Du har tagit över den lilla mottagningen på hörnet. Bygg upp den genom 10 nivåer till stadens sjukhus.'], L(['Ljungby Harbour', 'Ljungby Hamn'])) + ' ';
  if(n === GS.VALKOMMEN){ guideSteg(GS.RECEPTION); return guideMal(); }
  if(n === GS.RECEPTION){
    const p = T.pat.find((p) => p.guide);
    if(!p || p.lage !== 'beh') return { text: valk() + L(['A sneezing patient is coming in…', 'En nysande patient kliver in…']), vanta: true };
    const rec = S.rum.find((r) => r.typ === 'reception'), pr = personalI(S, rec);
    if(!T.pers.get(pr.id)?.sover){ guideSteg(GS.LAKARE); return guideMal(); }
    return { id: new RegExp('^pers' + pr.id + '$'), text: valk() + L(['{0} the receptionist has dozed off. Tap her to wake her up!', 'Receptionisten {0} har slumrat till. Tryck på henne så vaknar hon!'], pr.namn) };
  }
  if(n === GS.LAKARE){
    if(T.guideBotad){ T.guideBotad = false; toast(L(['Cured! The patient paid and left a heart.', 'Frisk! Patienten betalade och lämnade ett hjärta.']), 'hjarta'); guideSteg(GS.STOL); return guideMal(); }
    const ud = S.rum.find((r) => r.typ === 'unders'), pr = ud && personalI(S, ud), p = T.pat.find((p) => p.guide);
    if(!pr || !p){ T.guideVantaLakare = false; if(!p){ guideSteg(GS.STOL); return guideMal(); } return { text: '…', vanta: true }; }
    const iUnders = p.lage === 'beh' && p.plan[p.i] === 'unders';
    if(!T.guideVantaLakare) return { text: L(['Dr {0} is examining the patient…', 'Dr {0} undersöker patienten…'], pr.namn), vanta: true };
    if(!iUnders) return { text: L(['The patient walks to the exam room…', 'Patienten går till undersökningsrummet…']), vanta: true };
    return { id: new RegExp('^pers' + pr.id + '$'), text: L(['Tap Dr {0} to examine the patient.', 'Tryck på dr {0} så undersöker hon patienten.'], pr.namn) };
  }
  if(n === GS.STOL){
    const vr = S.rum.find((r) => r.typ === 'vantrum');
    if(T.guideSak){ guideSteg(GS.BYGG); return guideMal(); }
    if(C.plac?.typ === 'sak') return { id: /^placOk$/, text: L(['Drag the chair if you like, then tap the green tick to place it.', 'Dra stolen om du vill och tryck sedan på den gröna bocken för att ställa ut den.']), plac: true };
    if(C.modal?.typ === 'saker') return { id: /^sak_stol$/, text: L(['Pick a waiting chair.', 'Välj en väntrumsstol.']) };
    if(C.modal?.typ === 'rum') return { id: /^stallut$/, text: L(['Tap Place items.', 'Tryck på Ställ ut.']) };
    return { id: new RegExp('^rum' + vr.id + '$'), text: L(['More patients are coming and there are only two chairs. Tap the waiting room.', 'Fler patienter kommer och det finns bara två stolar. Tryck på väntrummet.']) };
  }
  if(n === GS.BYGG){
    const typ = T.guide5;
    if(T.guideByggt){ guideSteg(GS.MAL); return guideMal(); }
    if(C.plac?.typ === 'rum') return { id: /^placOk$/, text: L(['Drag the room where you want it, then tap the green tick.', 'Dra rummet dit du vill ha det och tryck på den gröna bocken.']), plac: true };
    if(C.modal?.typ === 'bygg') return { id: new RegExp('^bygg_' + typ + '$'), text: L(['Pick {0}.', 'Välj {0}.'], L(RUM[typ].namn)) };
    return { id: /^navBygg$/, text: typ === 'apotek' ? L(['Patients with sniffles need medicine. Tap Build.', 'Patienter med snuva behöver medicin. Tryck på Bygg.']) : L(['Time for a new room. Tap Build.', 'Dags för ett nytt rum. Tryck på Bygg.']) };
  }
  if(n === GS.GAVA){
    if(!gavaKlar()){ guideAvsluta(); return null; }
    if(C.modal?.typ === 'gava') return { id: /^gavaTa$/, text: L(['Tap Collect.', 'Tryck på Hämta.']) };
    return { id: /^sidGava$/, text: L(['A gift waits for you every day. Tap the gift!', 'En gåva väntar på dig varje dag. Tryck på gåvan!']) };
  }
  if(n === GS.MAL) return { text: L(['Every level has three goals. Reach them all to open the next level: a bigger floor and new rooms. Level 1 of 10 starts now!', 'Varje nivå har tre mål. Klara alla så öppnas nästa nivå med större golv och nya rum. Nivå 1 av 10 börjar nu!']), nasta: true, mal: true };
  return null;
}
// Apoteket som guiden bygger får en sjuksköterska direkt (annars fastnar steget på att ingen kan jobba där)
function guideTick(){
  if(S.guide.klar) return;
  if(S.guide.steg === GS.BYGG && T.guideByggt){ const r = S.rum.find((r) => r.id === T.guideByggt); if(r && RUM[r.typ].roll && !personalI(S, r)){ const p = anstall(S, RUM[r.typ].roll, r.typ === 'apotek' ? 'Sven' : null); toast(L(['{0} starts working in the {1}.', '{0} börjar jobba i {1}.'], p.namn, L(RUM[r.typ].namn).toLowerCase()), 'personal'); } }
}

// ---------- ritningen av världen ----------
const DEKOR = [];
function byggDekor(fb, yt){
  DEKOR.length = 0;
  const B = fb * RUTA, N = V.FH * RUTA, G0 = (V.FH + 1) * RUTA, D = (typ, x, y, v = 0) => DEKOR.push({ typ, x, y, v });
  // häcken följer husets sidor, träden står utanför i ojämna steg
  for(let y = 1 + yt; y <= V.FH; y++) for(const sida of [-1, 1]) D(y === V.FH ? 'hackslut' : 'hack', sida < 0 ? -26 : B + 26, y * RUTA - (y === V.FH ? 6 : 0), (y * 3 + sida) & 3);
  for(let y = -5; y < V.FH; y += 2){ const h = (y * 7 + 35) % 5; D('trad', -74 - h * 5, y * RUTA + 26, (y + 5) >> 1); D('trad', B + 78 + ((h * 3) % 5) * 5, y * RUTA + 50, ((y + 7) >> 1) + 2); D(h & 1 ? 'buske' : 'rabatt', -128 - h * 4, y * RUTA + 60, h); D(h & 1 ? 'rabatt' : 'buske', B + 136 + h * 4, y * RUTA + 20, h + 1); }
  for(let x = 40; x < B; x += 96) D('trad', x + ((x * 7) % 5) * 6, yt * RUTA - 86 - ((x >> 3) % 4) * 8, (x / 96 | 0) + 1);
  for(const x of [EX * RUTA - 14, (EX + 1) * RUTA + 14]) D('kruka', x, N + 18);
  D('lykta', (EX - 1.4) * RUTA, G0 - 6); D('lykta', (EX + 2.4) * RUTA, G0 - 6);
  D('bank', (EX + 3.9) * RUTA, G0 - 12); D('rabatt', (EX - 2.7) * RUTA, N + 16, 0); if(V.FB > 9) D('rabatt', (EX - 4.5) * RUTA, N + 16, 1);
  D('trad', -70, G0 - 30, 1); D('buske', B + 70, G0 - 34, 1);
}
// p7: prova ett tema i tio sekunder i det egna rummet
const temat = (r) => T.prov && T.prov.rum === r.id ? T.prov.tema : r.tema;
export function provaTema(r, tema){ T.prov = { rum: r.id, tema, t: 10 }; C.modal = null; const [b, h] = RUM[r.typ].storlek[Math.min(r.steg, 3)], v = vy(); cam.x = (r.x + b / 2) * RUTA - C.W / 2; cam.y = (r.y + h / 2) * RUTA - (v.top + v.bot) / 2; klampa(); P.h('tema_provat', { tema }); }
function provSlut(kop){ const q = T.prov, r = S.rum.find((r) => r.id === q.rum); T.prov = null; if(!r) return; if(kop){ if(!betalaDia(TEMAN[q.tema].dia)) return; S.teman[q.tema] = true; r.tema = q.tema; spara(); fest(C.W / 2, C.H * 0.4); toast(L(['{0} is yours!', '{0} är ditt!'], L(TEMAN[q.tema].namn)), 'tema'); } else M.oppna('tema', { rum: r.id }); }
// m2: tre eller fler väntar på rummet → en lapp på det första rummet av typen
const koRum = (r) => (T.ko?.[r.typ] || 0) >= 3 && RUM[r.typ].station.length && r.typ !== 'vantrum' && S.rum.find((q) => q.typ === r.typ && rumKlart(q)) === r && personalI(S, r);
let dekorFor = '';
function ritaVarld(dt){
  const nu = Date.now(), b = granser();
  const vx = vaxer(), FB = vx ? vx.fb : V.FB, YT = vx ? vx.y0 : 0, dk = FB + 'x' + V.FH + ',' + YT;
  if(dekorFor !== dk){ dekorFor = dk; byggDekor(FB, YT); }
  const jul = arJul(), fj = S.ort === 1, sno = jul || fj, stil = fj ? 10 + (S.niva >> 1) : S.niva, sn = (c) => sno ? G.snoa(c) : c;   // s1: snö, ljusslingor och gran
  g.fillStyle = sno ? '#f0f8ff' : '#86c04a'; g.fillRect(0, 0, C.W, C.H);
  // marken: gräs runtom, trottoar och gata nedanför
  const x0 = Math.floor(cam.x / RUTA) - 1, x1 = Math.ceil((cam.x + C.W) / RUTA) + 1, y0 = Math.floor(cam.y / RUTA) - 1, y1 = Math.ceil((cam.y + C.H) / RUTA) + 1;
  for(let y = y0; y < y1; y++) for(let x = x0; x < x1; x++){
    const inne = x >= 0 && x < FB && y >= YT && y < V.FH;
    if(inne) continue;
    const over = Math.abs(x - EX) < 2; let c;
    if(y === V.FH) c = G.gata(x === EX ? 'matta' : 'trottoar', x, y); else if(y === V.FH + 1) c = G.gata(over ? 'zebrakant' : 'kant', x, y); else if(y === V.FH + 2) c = G.gata(over ? 'zebra' : 'linje', x, y); else if(y === V.FH + 3) c = G.gata(over ? 'zebra' : 'gata', x, y);
    else if(y === V.FH + 4) c = G.gata('trottoar', x, y); else c = sno ? G.uteSno(x, y) : G.ute(x, y);
    bild(c, sx(x * RUTA), sy(y * RUTA)); if(sno && y >= V.FH && x !== EX && (y === V.FH || y === V.FH + 4 || (y === V.FH + 3 && x & 1))) bild(G.snoflack(x, y), sx(x * RUTA), sy(y * RUTA));
  }
  for(let y = Math.max(YT, y0); y < Math.min(V.FH, y1); y++) for(let x = Math.max(0, x0); x < Math.min(FB, x1); x++) bild(G.korridor(x, y, stil), sx(x * RUTA), sy(y * RUTA));
  void b;
  bild((fj ? G.snoa : (c) => c)(G.ytterVagg(FB, V.FH - YT, stil)), sx(-8), sy(YT * RUTA - G.FASAD * 2)); if(jul) bild(G.ljusslinga(FB * 16, Math.floor(C.t * 2)), sx(0), sy(YT * RUTA - 34));
  if(S.kop.helikopter || S.kop.helasjukhuset){ const hp = G.helipad(), hc = G.helikopter(Math.floor(C.t * 8) % 4), hx = V.FB * RUTA + 52; bild(hp, sx(hx), sy(8)); bild(hc, sx(hx + hp.width - hc.width), sy(6)); }
  // rummen (golv och bakvägg)
  for(const r of [...S.rum].sort((a, b) => a.y - b.y)){ const R = rekt(r); bild(G.rumBak(r.typ, R.b, R.h, temat(r), S.niva), sx(R.x * RUTA), sy(R.y * RUTA) - G.KRON * 2); if(jul && r.typ === 'vantrum'){ bild(G.ljusslinga(R.b * 16 - 4, Math.floor(C.t * 2)), sx(R.x * RUTA + 4), sy(R.y * RUTA)); bild(G.julgran(0, Math.floor(C.t * 3)), sx((R.x + R.b) * RUTA - 36), sy((R.y + 1) * RUTA + 8) - 54); } const sk = G.rumSkylt(r.typ); const kl = T.klara?.find((q) => q.id === r.id), st = kl && kl.t > 0.5 ? Math.abs(Math.sin((kl.t - 0.5) * 9)) * (1.3 - kl.t) * 26 : 0; bild(sk, sx((R.x + R.b / 2) * RUTA - sk.width), sy(R.y * RUTA + 2 - st)); }
  // fläckar
  for(const f of T.flackar){ const c = G.flack(f.v, f.steg); bild(c, sx(f.x * RUTA + 2), sy(f.y * RUTA + 10)); kn('flack' + f.id, sx(f.x * RUTA), sy(f.y * RUTA), RUTA, RUTA, () => { T.flackar = T.flackar.filter((q) => q !== f); mynt(1); ljud('torka'); fx({ typ: 'mynt', x: f.x * RUTA + 16, y: f.y * RUTA, v: 1 }); }); }
  // tryckytor för rummen (under sakerna och personerna)
  for(const r of S.rum){ const R = rekt(r); kn('rum' + r.id, sx(R.x * RUTA), sy(R.y * RUTA - 8), R.b * RUTA, R.h * RUTA + 8, () => { if(C.plac) return; ljud('oppna'); M.oppna('rum', { id: r.id }); }); }
  // djupsorterat: saker, personer och de främre väggarna
  const lista = [];
  for(const s of S.saker){ const d = SAKER[s.sak]; lista.push({ k: (s.y + d.h) * RUTA - 1, f: () => { const c = G.sak(s.sak, s.tier, Math.floor(C.t * 4) % 4); bild(c, sx(s.x * RUTA), sy((s.y + d.h) * RUTA - c.height * 2)); } }); }
  const slotAv = new Map(V.slots.map((s) => [s.key, s]));
  for(const p of T.pat){
    const sl = p.slot && (p.lage === 'beh' || p.lage === 'sitter') ? slotAv.get(p.slot) : null;
    let x = p.x, y = p.y, anim = p.vag.length ? 'walk' : 'idle', dir = p.dir, k = p.y;
    if(sl){ x = sl.px; y = sl.py; anim = sl.anim; dir = sl.dir; if(anim !== 'idle'){ const s = V.sakById.get(sl.sak); k = s ? (s.y + SAKER[s.sak].h) * RUTA + 0.2 : y; } }
    if(p.frisk) anim = p.vag.length ? 'walk' : 'happy';
    if(p.bar && !sl) anim = 'lie';
    const roll = p.barn ? 'barn' : 'patient';
    lista.push({ k, f: () => { g.globalAlpha = Math.max(0, Math.min(1, (p.ald || 0) / 0.3, p.tona == null ? 1 : p.tona / 0.3));   // a3
      if(p.bar && !sl){ const c = G.rullbar(Math.floor(p.fi)); bild(c, sx(x) - c.width, sy(y) - 18); y -= 14; }
      G.figur(g, { roll, look: p.look % (G.LOOKS?.[roll] || 8), anim, dir, fi: Math.floor(p.fi), symptom: p.frisk ? null : (SJUK[p.sjuk].symptom), frisk: !!p.frisk, bebis: !!p.bebis }, sx(x), sy(y + (SJUK[p.sjuk].symptom === 'ballong' && !p.frisk ? -2 : 0)));
      const bub = p.argFor ? (C.t % 1.6 < 0.7 ? 'arg' : 'rum_' + p.argFor) : p.bubblaT > 0 ? p.bubbla : (!p.frisk && p.nojd < 30 && p.lage !== 'beh' ? (C.t % 1.6 < 0.7 && p.plan[p.i] ? 'rum_' + p.plan[p.i] : 'arg') : (p.akut && !p.frisk ? 'utrop' : (SJUK[p.sjuk].sallsynt && !p.frisk ? 'sjuk_' + SJUK[p.sjuk].symptom : null)));
      if(bub){ const c = G.bubbla(bub); bild(c, sx(x) - c.width, sy(y) - (anim === 'lie' ? 56 : 92)); } g.globalAlpha = 1;
    } });
  }
  for(const pr of S.personal){ const e = T.pers.get(pr.id); if(!e) continue; if(e.hopp > 0) e.hopp -= dt;
    lista.push({ k: e.y, f: () => { const hopp = e.hopp > 0 ? Math.abs(Math.sin(e.hopp * 9)) * 12 : 0;
      G.figur(g, { roll: pr.roll, look: pr.look % (G.LOOKS?.[pr.roll] || 6), anim: e.anim, dir: e.dir, fi: Math.floor(e.fi), symptom: null }, sx(e.x), sy(e.y - hopp));
      if(pr.roll === 'vaktmastare' && (e.anim === 'work' || e.flack)){ const c = G.mopp(e.anim === 'work' ? Math.floor(C.t * 6) & 3 : 1); bild(c, sx(e.x) - c.width + (e.dir === 2 ? -10 : 10), sy(e.y) - c.height * 2 + 6); }
      if(e.sover){ const c = G.bubbla('zzz'); bild(c, sx(e.x) - c.width, sy(e.y) - 92); }
      kn('pers' + pr.id, sx(e.x) - 20, sy(e.y) - 56, 40, 60, () => tryckPersonal(pr, e));
    } }); }
  for(const r of S.rum){ const R = rekt(r); lista.push({ k: (R.y + R.h) * RUTA + 0.5, f: () => {
    bild(G.rumFram(r.typ, R.b, temat(r)), sx(R.x * RUTA), sy((R.y + R.h) * RUTA) - G.FRAMUPP * 2);
    if(!rumKlart(r, nu)){ bild(G.byggplats(R.b, R.h, Math.floor(C.t * 4) % 4), sx(R.x * RUTA), sy(R.y * RUTA));
      const kvar = (r.bygger - nu) / 1000; const w = bredd(tid(kvar), 14) + 44; const bx = sx((R.x + R.b / 2) * RUTA) - w / 2, by = sy((R.y + R.h / 2) * RUTA) - 18;
      panel(Math.round(bx / 2) * 2, by, Math.round(w / 2) * 2 + 2, 34, 'mork'); ikon('klocka', bx + 4, by + 1); text(tid(kvar), bx + 38, by + 23, { storlek: 14, farg: FARG.ljus }); }
    else if(koRum(r) && !C.plac && S.guide.klar){ const n = T.ko[r.typ], t = L(['{0} waiting', '{0} väntar'], n), w = Math.round((bredd(t, 13) + 40) / 2) * 2, x = sx((R.x + R.b / 2) * RUTA - w / 2), y = sy(R.y * RUTA - 20) + (C.t % 1 < 0.5 ? 0 : 2);
      panel(x, y, w, 28, 'mork'); ikon('klocka', x + 2, y - 2); text(t, x + 34, y + 19, { storlek: 13, farg: FARG.guld }); koKn.push(['ko' + r.id, x - 4, y - 8, w + 8, 44, () => { ljud('oppna'); M.oppna('ko', { rum: r.id }); }]); }   // m2: lappen på rummet
    else if(RUM[r.typ].roll && !personalI(S, r)){ const c = G.ikon('roll_' + RUM[r.typ].roll); const x = sx((R.x + R.b / 2) * RUTA) - 16, y = sy(R.y * RUTA + 18) + Math.round(Math.sin(C.t * 5) * 2) * 2; bild(G.bubbla('utrop'), x - 2, y - 2); bild(c, x + 36, y); }
  } }); }
  lista.push({ k: V.FH * RUTA + 0.5, f: () => bild(G.ytterFram(FB, stil, EX), sx(-8), sy(V.FH * RUTA - 4)) });
  const port = S.rum.find((r) => r.typ === 'ambulans'), px = port ? rekt(port).dorr.x * RUTA + 16 : -1e6;   // inget möblemang framför ambulansporten
  if(jul) for(const [gx, gy] of [[EX - 2, V.FH + 6.4], [EX + 3, V.FH + 6.8]]) lista.push({ k: gy * RUTA, f: () => G.ritFot(g, G.julgran(1, Math.floor(C.t * 3)), sx(gx * RUTA), sy(gy * RUTA)) });
  for(const d of DEKOR){ if((d.y > V.FH * RUTA && Math.abs(d.x - px) < 64) || sx(d.x) < -60 || sx(d.x) > C.W + 60 || sy(d.y) < -20 || sy(d.y) > C.H + 100) continue;
    lista.push({ k: d.y, f: () => G.ritFot(g, jul && d.typ === 'kruka' ? G.julgran(0, Math.floor(C.t * 3)) : fj && d.typ === 'trad' ? G.fjallgran(d.v) : fj && d.typ === 'rabatt' ? (d.v & 1 ? G.snogubbe() : G.skidor(d.v)) : sn(d.typ === 'trad' ? G.trad(d.v) : d.typ === 'hack' ? G.hack(d.v) : d.typ === 'hackslut' ? G.hack(d.v, true) : d.typ === 'lykta' ? G.lykta() : d.typ === 'bank' ? G.bank() : d.typ === 'rabatt' ? G.blomrabatt(d.v) : d.typ === 'kruka' ? G.kruka() : G.buske(d.v)), sx(d.x), sy(d.y)) }); }
  // ambulansen kör in på gatan och stannar vid ambulanshallen
  if(T.amb){ const a = T.amb, hall = S.rum.find((r) => r.id === a.rum);
    if(hall){ const R = rekt(hall), mx = R.dorr.x * RUTA + 16, inne = V.FH * RUTA + 14, ute = (V.FH + UTE) * RUTA + 150, mj = (a) => a * a * (3 - 2 * a);
      const y = a.lage === 'kor' ? ute + (inne - ute) * mj(Math.min(1, a.t / 3)) : a.lage === 'aker' ? inne + (ute - inne) * mj(Math.min(1, a.t / 2.6)) : inne;
      lista.push({ k: Math.max(y - 20, V.FH * RUTA + 1), f: () => { G.ritFot(g, G.ambulans(a.lage === 'kor' || a.lage === 'aker' ? Math.floor(C.t * 6) % 4 : 0, a.lage !== 'aker', a.lage === 'lossar'), sx(mx), sy(y));
        if(a.lage === 'vantar'){ const c = G.bubbla('utrop'); bild(c, sx(mx) - c.width, sy(y) - 112 + Math.round(Math.sin(C.t * 6) * 2) * 2);
          kn('ambulans', sx(mx) - 32, sy(y) - 100, 64, 104, () => { a.lossa = true; ljud('klick'); }); } } }); } }
  const koKn = []; const op = operaKan(); if(op){ const R = rekt(op.rum), t = L(['Operate!', 'Operera!']), w = Math.round((bredd(t, 13) + 42) / 2) * 2, x = Math.round(sx((R.x + R.b / 2) * RUTA) - w / 2), y = sy(R.y * RUTA) - 6 + (Math.sin(C.t * 5) > 0 ? 2 : 0);
    if(x > -w && x < C.W && y > vy().top - 20){ lista.push({ k: 1e8, f: () => { panel(x, y, w, 28, 'mork'); ikon('rum_operation', x + 2, y - 2); text(t, x + 36, y + 19, { storlek: 13, farg: FARG.guld }); } }); koKn.push(['opera', x - 4, y - 8, w + 8, 44, () => operaStart(op.p)]); } } lista.sort((a, b) => a.k - b.k); for(const o of lista) o.f(); for(const k of koKn) kn(...k);
  if(jul) for(let i = 0; i < 54; i++){ const x = (i * 97.3 + Math.sin(C.t * 0.7 + i) * 14 + C.t * 9) % (C.W + 20) - 10, y = (i * 61.7 + C.t * (26 + (i % 5) * 7)) % (C.H + 20) - 10, wx = varldX(x), wy = varldY(y); if(wx > -8 && wx < V.FB * RUTA + 8 && wy > -60 && wy < V.FH * RUTA) continue; g.fillStyle = i % 3 ? '#ffffff' : '#cfe2f4'; const z = i % 4 ? 2 : 4; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, z, z); }
  // placeringen
  if(C.plac){ const p = C.plac, [pb, ph] = placStorlek(), ok = placGiltig();
    g.globalAlpha = 0.8;
    if(p.typ === 'rum') bild(G.rumBak(p.rumTyp, pb, ph, 'standard', S.niva), sx(p.x * RUTA), sy(p.y * RUTA) - G.KRON * 2);
    else { const c = G.sak(p.sak, p.tier || 0, 0); bild(c, sx(p.x * RUTA), sy((p.y + ph) * RUTA - c.height * 2)); }
    g.globalAlpha = 1; bild(G.ram(pb, ph, ok), sx(p.x * RUTA) - 4, sy(p.y * RUTA) - 4);
    if(p.typ === 'sak'){ const r = S.rum.find((r) => r.id === p.rum); if(r){ const R = rekt(r), st = V.staffPlats.get(r.id), rl = RUM[r.typ].roll;
      if(st && rl){ const tar = st.x >= p.x && st.x < p.x + pb && st.y >= p.y && st.y < p.y + ph; g.globalAlpha = tar ? 0.35 : 0.9; ikon('roll_' + rl, sx(st.x * RUTA), sy(st.y * RUTA)); }   // u5: här står personalen
      g.globalAlpha = 0.35; for(let y = R.y + 1; y < R.y + R.h; y++) for(let x = R.x; x < R.x + R.b; x++) if(!V.SAK[y * V.FB + x] || V.SAK[y * V.FB + x] === p.flytta) bild(G.ledig(true), sx(x * RUTA), sy(y * RUTA)); g.globalAlpha = 1; } }
  }
  // a7: rummet blir klart. Ställningen faller, lampan tänds och skylten studsar
  for(const q of T.klara || []){ q.t += dt; const r = V.rumById.get(q.id); if(!r) continue; const R = rekt(r), x = sx(R.x * RUTA), y = sy(R.y * RUTA);
    if(q.t < 0.5){ const e = q.t / 0.5; g.save(); g.beginPath(); g.rect(x, y - 40, R.b * RUTA, R.h * RUTA + 40); g.clip(); g.globalAlpha = 1 - e * 0.4; bild(G.byggplats(R.b, R.h, 0), x, y + Math.round(e * e * R.h * RUTA / 2) * 2); g.restore(); }
    else if(q.t < 1.3){ if(!q.damm){ q.damm = true; ljud('pling'); for(let i = 0; i < R.b; i++) fx({ typ: 'puff', x: (R.x + i + 0.5) * RUTA, y: (R.y + R.h) * RUTA, liv: 0.8 }); for(let i = 0; i < 3; i++) fx({ typ: 'glimt', x: (R.x + 0.5 + i * (R.b - 1) / 2) * RUTA, y: (R.y + 0.8) * RUTA, t: -i * 0.12, liv: 0.6 }); }
      g.fillStyle = `rgba(255,240,170,${0.5 * (1 - (q.t - 0.5) / 0.8)})`; g.fillRect(x + 4, y + 8, R.b * RUTA - 8, R.h * RUTA - 20); } }
  if(T.klara) T.klara = T.klara.filter((q) => q.t < 1.3);
  // effekterna i världen
  for(const f of T.fx){ if(f.skarm) continue; const a = 1 - f.t / (f.liv || 1.4), yy = sy(f.y) - f.t * 36;
    g.globalAlpha = Math.max(0, Math.min(1, a * 2));
    if(f.typ === 'mynt'){ bild(G.smaMynt(Math.floor(f.t * 10) % 4), sx(f.x) - 22, yy - 12); text('+' + tal(f.v), sx(f.x) - 4, yy, { storlek: 16, farg: FARG.guld, skugga: FARG.mork }); }
    if(f.typ === 'dia'){ ikon('diamant', sx(f.x) - 24, yy - 22, 2); text('+' + f.v, sx(f.x) + 10, yy, { storlek: 16, farg: '#a8e4f0', skugga: FARG.mork }); }
    if(f.typ === 'hjarta'){ bild(G.hjartaLiten(), sx(f.x) - 7, yy - 30); }
    if(f.typ === 'arg'){ const c = G.bubbla('arg'); bild(c, sx(f.x) - c.width, yy - 40); }
    if(f.typ === 'glimt' && f.t >= 0){ const c = G.glimt(Math.floor(f.t / (f.liv || 0.6) * 4)); bild(c, sx(f.x) - c.width, sy(f.y) - c.height); }
    if(f.typ === 'puff'){ const c = G.puff(Math.min(3, Math.floor(f.t * 6))); bild(c, sx(f.x) - c.width, sy(f.y) - c.height * 2); }
    g.globalAlpha = 1; }
  void dt;
}
function tryckPersonal(pr, e){
  if(e.sover){ e.sover = false; ljud('pling'); return; }
  if(!S.guide.klar && S.guide.steg === GS.LAKARE && T.guideVantaLakare){ T.guideVantaLakare = false; ljud('klick'); return; }
  if(C.plac) return;
  ljud('oppna'); M.oppna('anstalld', { id: pr.id });
}

// ---------- journaltavlan, sidoknapparna och brickan ----------
function ritaHud(){
  const x = 8, y = C.st + 4, w = C.W - 16, h = 84;
  bild(G.journal(Math.round(w / 2), h / 2), x, y);
  kn('journal', x, y, w, h, () => { ljud('oppna'); M.oppna('mal'); });
  // vänster: nivån och sjukhusets namn, stjärnmätaren
  const n = S.niva + 1;
  text(L(['Level {0}', 'Nivå {0}'], n) + '/' + NIVAER.length, x + 16, y + 28, { storlek: 13, farg: FARG.mint });
  text(sjukhusNamn(), x + 16, y + 47, { storlek: 16, max: w * 0.56 });
  const k = malKlara();
  for(let i = 0; i < 3; i++){ g.globalAlpha = i < k ? 1 : 0.3; ikon('stjarna', x + 14 + i * 30, y + 48, 2); } g.globalAlpha = 1;
  if(nivaKlar()){ const pul = Math.sin(C.t * 6) > 0; text(L(['Next level!', 'Nästa nivå!']), x + 112, y + 70, { storlek: 13, farg: pul ? FARG.rod : FARG.text }); }
  else G.ekg(g, x + 112, y + 56, 64, 18, C.t);
  // höger: mynt, diamanter, hjärtan
  const rx = x + w - 14;
  const chip = (ik, v, yy, id, fn) => { const tw = bredd(v, 16); ikon(ik, rx - tw - 34, yy - 20); text(v, rx, yy, { just: 'right', storlek: 16 }); if(id) kn(id, rx - tw - 40, yy - 24, tw + 44, 30, fn); };
  const studs = T.studs && C.t - T.studs < 0.25 ? -2 : 0; T.hudMynt = { x: rx - bredd(tal(S.mynt), 16) - 20, y: y + 22 };
  chip('mynt', tal(S.mynt), y + 28 + studs, 'hudMynt', () => { ljud('oppna'); M.oppna('butik', { flik: 'dia' }); });
  chip('diamant', tal(S.dia), y + 51, 'hudDia', () => { ljud('oppna'); M.oppna('butik', { flik: 'dia' }); });
  chip('hjarta', hjartan(S) + ' %', y + 74);
  // dagens mål (nästa ej klara) under tavlan
  const ny = y + h + 4, mal = NIVAER[S.niva].mal.find((m) => { const [a, b] = malVarde(m); return a < b; });
  if(T.smitt){ const q = T.smitt; panel(x, ny, Math.round(w / 2) * 2, 36, 'mork'); ikon('sjuk_hosta', x + 4, ny + 2); text(L(['Big Outbreak: cure {0}', 'Smittdagen: bota {0}'], q.mal), x + 40, ny + 18, { storlek: 14, farg: FARG.guld, max: w - 150 }); matare(x + 40, ny + 23, w - 50, 6, q.n / q.mal, 'gul'); text(`${q.n}/${q.mal} · ${tid(Math.max(0, q.t))}`, x + w - 10, ny + 18, { just: 'right', storlek: 14, farg: FARG.ljus }); }
  else {
  const ms = mal ? malText(mal) : nivaKlar() ? L(['All goals done. Open the next level!', 'Alla mål klara. Öppna nästa nivå!']) : S.fjall && !S.park ? L(['A new hospital in the mountains!', 'Ett nytt sjukhus i fjällen!']) : L(['Top level reached. The hospital is complete!', 'Högsta nivån nådd. Sjukhuset är klart!']);
  panel(x, ny, Math.round(w / 2) * 2, 36, 'mint'); ikon(mal ? 'uppdrag' : 'stjarna', x + 4, ny + 2);
  text(ms, x + 40, ny + (mal ? 18 : 23), { storlek: 14, farg: FARG.ljus, max: w - (mal ? 120 : 50) });
  if(mal){ const [a, b] = malVarde(mal); matare(x + 40, ny + 23, w - 50, 6, a / b, 'gul'); const t2 = `${tal(Math.min(a, b))}/${tal(b)}`; text(t2, x + w - 10, ny + 18, { just: 'right', storlek: 14, farg: FARG.ljus }); }
  kn('malrad', x, ny, w, 36, () => { ljud('oppna'); if(nivaKlar()) nastaNiva(); else if(!mal && S.fjall && !S.park) M.oppna('ort', {}); else M.oppna('mal'); });
  }
  // sidoknappar till vänster
  let sy0 = ny + 48; const d = 44;
  const sida = (id, ik, prick, fn, etikett) => { rundKnapp(id, 10, sy0, d, 'vit', ik, etikett, fn, { prick, skylt: true }); sy0 += d + (etikett ? 24 : 10); };
  sida('sidGava', 'gava', gavaKlar(), () => { ljud('oppna'); M.oppna('gava'); }, L(['Gift', 'Gåva']));
  sida('sidUppdrag', 'uppdrag', uppdragKlart() > 0, () => { ljud('oppna'); M.oppna('uppdrag'); }, L(['Tasks', 'Uppdrag']));
  // Journalen, Kompisar och Veckan ligger under Mer, så att knapparna inte täcker rummen (rapporten u2)
  // höger: turbo, erbjudandet
  let hy = ny + 48; const hx = C.W - 10 - d;
  const turbo = S.turboTill > Date.now();
  rundKnapp('sidTurbo', hx, hy, d, turbo ? 'gul' : 'vit', 'turbo', turbo ? tid((S.turboTill - Date.now()) / 1000) : gratisTurbo() ? L(['Free', 'Gratis']) : L(['Turbo', 'Turbo']), () => { ljud('oppna'); M.oppna('turbo'); }, { skylt: true, prick: gratisTurbo() && !turbo }); hy += d + 24;
  if(smittKan()){ rundKnapp('sidSmitt', hx, hy, d, 'gron', 'sjuk_hosta', L(['Outbreak', 'Smittdag']), () => { ljud('oppna'); M.oppna('smitt'); }, { skylt: true }); hy += d + 24; }
  if(startpaketAktivt()){ rundKnapp('sidErbjudande', hx, hy, d, 'rod', 'kop_startpaket', L(['Starter', 'Start']), () => { ljud('oppna'); M.oppna('erbjudande'); }, { skylt: true }); }
}
export const gratisTurbo = () => S.niva >= 1 && !S.gratisTurbo;   // p6: den första turbon är gratis
// p2: knappen i kanten visas i tre dygn och försvinner sedan. Paketet ligger alltid kvar i butiken till samma pris.
export const startpaketAktivt = () => S.startpaket.visad && !S.kop.startpaket && !S.kop.helasjukhuset && Date.now() < S.startpaket.visad + 72 * 3600e3;
function ritaBricka(){
  const h = 92 + C.sb, y = C.H - h;
  bild(G.bricka(Math.ceil(C.W / 2), Math.ceil(h / 2)), 0, y);
  if(C.plac){ // placeringen: ✓ och ✗
    const ok = placGiltig(), p = C.plac;
    const t = p.pris ? (p.typ === 'rum' ? L(['Build for {0}', 'Bygg för {0}'], tal(p.pris)) : L(['Place for {0}', 'Ställ ut för {0}'], tal(p.pris))) : L(['Move here', 'Flytta hit']);
    text(ok ? t : L(['Does not fit here', 'Får inte plats här']), C.W / 2, y + 22, { just: 'center', storlek: 14, farg: ok ? FARG.ljus : '#ffb0a0', skugga: FARG.mork });
    rundKnapp('placAvbryt', C.W / 2 - 92, y + 30, 52, 'rod', 'stang', '', () => placAvbryt());
    rundKnapp('placOk', C.W / 2 + 40, y + 30, 52, ok ? 'mint' : 'gra', 'ok', '', () => placOk());
    return;
  }
  if(T.prov){ const q = T.prov, t = TEMAN[q.tema]; text(L(['Trying {0}: {1} s', 'Provar {0}: {1} s'], L(t.namn), Math.ceil(q.t)), C.W / 2, y + 22, { just: 'center', storlek: 14, farg: FARG.ljus, skugga: FARG.mork });
    knapp('provNej', 20, y + 34, C.W / 2 - 28, 46, L(['Go back', 'Tillbaka']), () => { ljud('stang'); provSlut(false); }, { farg: 'vit', storlek: 14 }); knapp('provKop', C.W / 2 + 8, y + 34, C.W / 2 - 28, 46, L(['Buy · {0}', 'Köp · {0}'], t.dia), () => { ljud('klick'); provSlut(true); }, { farg: 'gul', ikon: 'diamant', storlek: 14 }); return; }
  const d = 56, gap = (C.W - 4 * d) / 5;
  const nav = [['navBygg', 'bygg', 'gul', L(['Build', 'Bygg']), () => M.oppna('bygg')], ['navPersonal', 'personal', 'mint', L(['Staff', 'Personal']), () => M.oppna('personal')],
    ['navButik', 'butik', 'rod', L(['Shop', 'Butik']), () => { M.oppna('butik'); }], ['navMer', 'mer', 'bla', L(['More', 'Mer']), () => M.oppna('mer')]];
  nav.forEach(([id, ik, f, et, fn], i) => rundKnapp(id, Math.round(gap + i * (d + gap)), y + 8, d, f, ik, et, () => { ljud('oppna'); fn(); }, { prick: (id === 'navPersonal' && S.rum.some((r) => RUM[r.typ].roll && !personalI(S, r) && rumKlart(r))) || (id === 'navButik' && startpaketAktivt()) }));
}

// ---------- guidens ruta ovanpå ----------
function ritaGuide(){
  const m = guideMal(); if(!m) return;
  const mal = m.id ? C.KN.filter((k) => m.id.test(k.id)).pop() : null;
  // tona ner allt utom målet
  g.fillStyle = 'rgba(42,28,30,0.55)';
  const skak = T.skak && C.t - T.skak < 0.35 ? Math.round(Math.sin((C.t - T.skak) * 50) * 3) * 2 : 0;
  if(mal){ const pad = 6, x = mal.x - pad + skak, y = mal.y - pad, w = mal.w + pad * 2, h = mal.h + pad * 2;
    g.beginPath(); g.rect(0, 0, C.W, C.H); g.rect(x + w, y, -w, h); g.fill('evenodd');
    g.strokeStyle = skak ? '#e0574a' : Math.sin(C.t * 8) > 0 ? '#f2b84b' : '#fff8ec'; g.lineWidth = 4; g.strokeRect(x, y, w, h);
    const hc = G.hand(Math.floor(C.t * 3) % 2); bild(hc, x + w / 2 - 8, y + h + 2 + Math.round(Math.sin(C.t * 6) * 2) * 2);
  } else if(!m.plac) g.fillRect(0, 0, C.W, C.H);
  // textrutan: uppe om målet är långt ner, annars nere
  const tw = C.W - 32, rader = stycke.length && 1; void rader;
  const bw = tw - 24, st = 16; const hTxt = Math.max(1, radbryt(m.text, bw - 64, st).length) * 21;
  const bh = Math.max(116, hTxt + 94);
  // K5: bubblan läggs under målet om det får plats där (ovanför brickan), annars ovanför – aldrig över målet
  const golv = C.H - C.sb - 100, under = mal ? golv - (mal.y + mal.h + 24) : 0;
  const by = !mal ? golv - bh - 6 : under >= bh ? mal.y + mal.h + 24 : Math.max(C.st + 96, mal.y - bh - 40);
  const bx = 16;
  panel(bx, Math.round(by / 2) * 2, Math.round(tw / 2) * 2, Math.round(bh / 2) * 2, 'blad');
  G.figur(g, { roll: 'lakare', look: 0, anim: 'idle', dir: 0, fi: Math.floor(C.t * 8), symptom: null }, bx + 34, Math.round(by / 2) * 2 + 74);
  stycke(m.text, bx + 66, by + 40, bw - 64, { storlek: st, rad: 21 });
  const kny = by + bh - 50;
  knapp('ghoppa', bx + 12, kny, 128, 38, L(['Skip guide', 'Hoppa över']), guideHoppa, { farg: 'vit', storlek: 13 });
  if(m.nasta) knapp('gnasta', bx + tw - 140, kny, 128, 38, L(['Next', 'Nästa']), guideNasta, { farg: 'mint' });
  if(m.mal){ /* målen syns i tavlan överst */ }
}
// Under guiden går bara tryck på målet (och Hoppa över / Nästa) igenom
function guideTillater(k){
  const m = guideMal(); if(!m) return true;
  if(k && (k.id === 'ghoppa' || k.id === 'gnasta')) return true;
  if(m.plac && k && /^(placOk|placAvbryt)$/.test(k.id)) return m.id ? m.id.test(k.id) : true;
  return !!(k && m.id && m.id.test(k.id));
}

// ---------- tryck, drag och skroll ----------
let ned = null;
cv.addEventListener('pointerdown', (e) => {
  ljudStart(); const x = e.clientX, y = e.clientY;
  const k = traff(x, y);
  ned = { x, y, x0: x, y0: y, t: performance.now(), k, drag: false, cam: { ...cam } };
  if(C.modal && M.skrollStart?.(x, y)) ned.skroll = true;
  else if(C.plac && !C.modal){ const [pb, ph] = placStorlek(), wx = varldX(x), wy = varldY(y); if(wx >= C.plac.x * RUTA - 16 && wy >= C.plac.y * RUTA - 16 && wx < (C.plac.x + pb) * RUTA + 16 && wy < (C.plac.y + ph) * RUTA + 16 && y > vy().top - 20 && y < vy().bot){ ned.ghost = { dx: wx - C.plac.x * RUTA, dy: wy - C.plac.y * RUTA }; } }
  C.tryck = k && !ned.skroll ? k : null;
});
cv.addEventListener('pointermove', (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY;
  if(!ned.drag && Math.hypot(x - ned.x0, y - ned.y0) > 9){ ned.drag = true; C.tryck = null; }
  if(!ned.drag) return;
  if(ned.skroll){ M.skroll?.(y - ned.y); }
  else if(ned.ghost && C.plac){ const [pb, ph] = placStorlek(); C.plac.x = Math.max(0, Math.min(V.FB - pb, Math.round((varldX(x) - ned.ghost.dx) / RUTA))); C.plac.y = Math.max(0, Math.min(V.FH - ph, Math.round((varldY(y) - ned.ghost.dy) / RUTA))); }
  else if(!C.modal && (S.guide.klar || C.plac)){ cam.x = ned.cam.x - (x - ned.x0); cam.y = ned.cam.y - (y - ned.y0); klampa(); }
  ned.x = x; ned.y = y;
});
const slapp = (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY, var_ = ned; ned = null; C.tryck = null;
  if(var_.skroll){ M.skrollSlut?.(); if(var_.drag) return; }
  if(var_.drag) return;
  const k = traff(x, y);
  if(!guideTillater(k)){ ljud('nej'); T.skak = C.t; return; }
  if(k){ k.fn(x, y); return; }
  if(C.modal){ M.utanfor?.(x, y); return; }
  if(C.plac && y > vy().top - 20 && y < vy().bot){ const [pb, ph] = placStorlek(); C.plac.x = Math.max(0, Math.min(V.FB - pb, Math.floor(varldX(x) / RUTA - pb / 2 + 0.5))); C.plac.y = Math.max(0, Math.min(V.FH - ph, Math.floor(varldY(y) / RUTA - ph / 2 + 0.5))); }
};
cv.addEventListener('pointerup', slapp);
cv.addEventListener('pointercancel', () => { ned = null; C.tryck = null; });
cv.addEventListener('wheel', (e) => { if(C.modal) M.skroll?.(-e.deltaY, true); else { cam.y += e.deltaY; cam.x += e.deltaX; klampa(); } }, { passive: true });

// ---------- välkommen tillbaka, erbjudanden ----------
export const kassaTim = () => (S.kop.helikopter || S.kop.helasjukhuset ? KASSA_TIM_HELI : KASSA_TIM);
// Den som köpte Ambulanshelikoptern före 1.1.1 behåller den gamla, större kassan. Alla får den gamla kassan en sista gång.
const kassan = (min) => S.heliForr ? Math.min(min, KASSA_TIM_HELI * 60) * 0.5 : kassaMin(min, S.kop.helikopter || S.kop.helasjukhuset);
function valkommenTillbaka(){
  const borta = Date.now() - (S.sistSedd || Date.now());
  if(borta < 3 * 60e3 || !S.guide.klar) return;
  const summa = Math.round((S.takt || 0) * (gammalKassa ? Math.min(kassaTim() * 60, borta / 60e3) * 0.5 : kassan(borta / 60e3))); gammalKassa = false;
  if(summa < 5) return;
  M.oppna('valkommen', { rond: T.rond, summa, full: borta > kassaTim() * 3600e3, tim: Math.round(borta / 3600e3) });
}
// p1 + s3: ett nytt besök räknas vid start och när appen har varit i bakgrunden i 30 minuter. Då sparas förra passet till ronden.
const NYTT_BESOK = 30 * 60e3;
function nyttBesok(){ S.sessioner++; T.salj = false; const q = S.pass; T.rond = q && q.bota + q.arg >= 3 && S.guide.klar ? q : null; S.pass = { bota: 0, arg: 0, ko: {} }; }
export function visaRond(){ const q = T.rond; T.rond = null; if(q) M.oppna('rond', { q }); }
function kollaErbjudande(){
  if(S.kop.startpaket || S.kop.helasjukhuset || S.startpaket.visad || S.niva < 2 || S.sessioner < 3 || !S.guide.klar || C.modal || !salj()) return;
  S.startpaket.visad = Date.now(); P.h('erbjudande_visat', { kop: 'startpaket' }); M.oppna('erbjudande'); spara();
}

// ---------- köpen ----------
P.kopKopplingar({
  ge(k){ const d = KOP[k]; if(!d) return false;
    if(d.once) S.kop[k] = true;
    if(k === 'helasjukhuset'){ S.kop.guldstetoskop = true; S.kop.helikopter = true; S.dia += 10000; for(const t of ['bla', 'sol', 'skog', 'godis']) S.teman[t] = true; }
    if(k === 'startpaket'){ S.dia += 800; S.teman.bla = true; anstall(S, 'skoterska'); }
    if(k === 'diamanthog') S.dia += 6000;
    if(k === 'kaffekassa'){ mynt(2000, 'kop'); S.dia += 40; }
    spara(); fest(C.W / 2, C.H / 2); ljud('kop'); return true; },
  tack: (k) => setTimeout(() => { if(S.guide.klar) M.oppna('tack', { kop: k }); }, 250),
  harTx: (id) => S.tx.includes(id), sparaTx: (id) => { S.tx = [...S.tx.slice(-80), id]; spara(); }, agt: (k) => !!S.kop[k],
});

// ---------- K17: belöningar flyger i en båge till räknaren, som studsar ----------
export function flyg(x, y, typ = 'mynt', vant = 0){ (T.flyg || (T.flyg = [])).push({ x, y, typ, t: -vant }); }
function ritaFlyg(dt){
  if(!T.flyg?.length) return;
  const mal = T.hudMynt || { x: C.W - 60, y: 40 }, dia = { x: mal.x, y: mal.y + 24 };
  for(const f of T.flyg){ f.t += dt; if(f.t < 0) continue; const a = Math.min(1, f.t / 0.6), e = a * a * (3 - 2 * a), m = f.typ === 'dia' ? dia : mal;
    const cx = (f.x + m.x) / 2, cy = Math.min(f.y, m.y) - 80, u = 1 - e;
    const px = u * u * f.x + 2 * u * e * cx + e * e * m.x, py = u * u * f.y + 2 * u * e * cy + e * e * m.y;
    if(f.typ === 'dia') ikon('diamant', Math.round(px / 2) * 2 - 12, Math.round(py / 2) * 2 - 12); else bild(G.smaMynt(Math.floor(f.t * 12) % 4), Math.round(px / 2) * 2 - 10, Math.round(py / 2) * 2 - 10);
    if(a >= 1 && !f.klar){ f.klar = true; T.studs = C.t; } }
  T.flyg = T.flyg.filter((f) => !f.klar);
}

// ---------- balansagentens händelse: allt som är upplåst är köpt ----------
const alltKopt = () => { const n = NIVAER[S.niva]; return RUMORDNING.every((t) => rumNiva(t) > S.niva || S.rum.some((r) => r.typ === t)) && S.personal.every((p) => p.skill >= 5)
  && S.saker.every((q) => SAKER[q.sak].pryd || q.tier >= n.tier) && S.rum.every((r) => r.typ === 'ambulans' || r.steg >= Math.min(3, n.steg)); };

// ---------- huvudloopen ----------
let sist = performance.now(), sparTid = 0, minutTid = 0;
function loop(nu){
  const dt = Math.min(0.1, (nu - sist) / 1000); sist = nu; C.t += dt;
  dagen();
  if(!document.hidden){ steg(S, T, C.modal?.paus ? 0 : dt, krokar); guideTick(); }
  T.forsta = false; vaxtTick(dt); smittTick(dt); gcTick(dt); operaTick(dt); fjallTick(); if(!document.hidden) S.nivaStat.tid = (S.nivaStat.tid || 0) + dt;
  if(T.prov){ T.prov.t -= dt; if(T.prov.t <= 0) provSlut(false); }
  if(T.ko) for(const k in T.ko){ const o = passet().ko; if(T.ko[k] > (o[k] || 0)) o[k] = T.ko[k]; }
  for(const r of S.rum) if(r.bygger && r.bygger <= Date.now()){ if(Date.now() - r.bygger < 5000) (T.klara || (T.klara = [])).push({ id: r.id, t: 0 }); r.bygger = 0; spara(); }
  minutTid += dt; if(!document.hidden) window.balans8?.tick(dt); if(minutTid >= 60){ minutTid = 0; if(S.guide.klar && alltKopt()) window.balans8?.ingetAttKopa(); const m = T.myntMinut || 0; T.myntMinut = 0; S.takt = rimligTakt(Math.round((S.takt ? S.takt * 0.7 + m * 0.3 : m) * 10) / 10, S, S.ort | 0, S.kop); }
  sparTid += dt; if(sparTid > 5){ sparTid = 0; spara(); }
  g.setTransform(C.dpr, 0, 0, C.dpr, 0, 0); g.imageSmoothingEnabled = false;
  C.KN.length = 0;
  ritaVarld(dt);
  ritaHud(); ritaBricka();
  if(T.vaxt?.stjarna){ const a = Math.min(1, (T.vaxt.t - 0.35 - vaxer().n * 0.3) / 0.35), st = [2, 4, 6, 8][Math.min(3, Math.floor(a * 4))]; ikon('stjarna', C.W / 2 - st * 8, C.H * 0.42 - st * 8 - (a >= 1 ? Math.round(Math.sin(C.t * 8) * 2) * 2 : 0), st); }
  for(const f of T.fx){ if(!f.skarm) continue; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; bild(G.konfetti(f.i), f.x, f.y); }
  if(C.modal) M.rita(dt);
  ritaFlyg(dt);
  ritaGuide();
  ritaToast(dt);
  if(!C.modal && !C.plac) kollaErbjudande();
  requestAnimationFrame(loop);
}

// ---------- start ----------
storlekar(); centrera();
lakarna(S); nyttBesok(); dagen(); kollaBok();
P.startaStats(befintlig);
M.init({ salj, bytOrt, parkKassa, toppen, operaKlar, prydKvar, smittStart, visaRond, provaTema, gratisTurbo, glimtSak, hoppa, farPlats, ordnaGolvet, flyg, spara, borjaBygga, borjaSak, flyttaRum, betala, betalaDia, mynt, malVarde, malText, malKlara, nivaKlar, nastaNiva, personalTak, sjukhusNamn, uppdragVarde, guideStart, kassaTim, startpaketAktivt, fest, centrera, krokar });
P.startaButik(() => {});
P.startaNotiser({ lage: () => ({ kassaFull: S.takt > 0 ? Date.now() + kassaTim() * 3600e3 : null, sjukhus: sjukhusNamn() }), serverInfo: () => ({ stjarnor: rang(), svit: S.gava.svit | 0, idag: S.dag?.st.bota | 0 }), oppnad: () => {} });
P.startaUppdatering();
if(!S.guide.klar && S.guide.steg === 0) T.guideSpawnStopp = true;
else if(!S.guide.klar) guideStart(Math.max(GS.STOL, S.guide.steg));
valkommenTillbaka(); if(!C.modal) visaRond();
document.addEventListener('visibilitychange', () => { if(document.hidden){ spara(); P.gcSkicka(toppen().n); return; } const lange = Date.now() - S.sistSedd > NYTT_BESOK; if(lange) nyttBesok(); dagen(); if(C.modal?.typ !== 'valkommen') valkommenTillbaka(); if(lange && !C.modal) visaRond(); });
musik(musikNamn());
document.fonts?.load?.('16px Pix').catch(() => {});
requestAnimationFrame(loop);

// för testerna och skärmbilderna
window.SPEL = { S: () => S, bytOrt, T, C, V, kn: () => C.KN.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
  guideMal: () => { const m = guideMal(); if(!m) return null; const k = m.id ? C.KN.filter((k) => m.id.test(k.id)).pop() : null; return { text: m.text, vanta: !!m.vanta, nasta: !!m.nasta, mal: k ? { id: k.id, x: k.x, y: k.y, w: k.w, h: k.h } : null }; },
  cam, nastaNiva, centrera, guideStart, oppna: (...a) => M.oppna(...a), anstall: (r) => anstall(S, r), bygg: () => { bygg(S); placeraPersonal(S); }, spara };
void NAMN; void GAVOR; void klarDia; void stationer;
